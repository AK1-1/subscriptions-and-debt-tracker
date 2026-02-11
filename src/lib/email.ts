import nodemailer from "nodemailer";

// For local dev, use Ethereal (fake SMTP) – prints preview URL to console.
// For production, swap with real SMTP credentials via env vars.

let transporter: nodemailer.Transporter | null = null;

async function getTransporter() {
    if (transporter) return transporter;

    // Check if real SMTP is configured
    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT || "587"),
            secure: process.env.SMTP_SECURE === "true",
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    } else {
        // Use Ethereal for testing (fake emails you can preview)
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });
        console.log("📧 Using Ethereal test account:", testAccount.user);
    }

    return transporter;
}

type DueItem = {
    name: string;
    type: "Subscription" | "Loan EMI" | "Credit Card";
    amount: string;
    dueDate: string;
    daysUntilDue: number;
};

export async function sendDailySummaryEmail(
    to: string,
    items: DueItem[],
    totalDue: string
) {
    const transport = await getTransporter();

    const overdueItems = items.filter((i) => i.daysUntilDue < 0);
    const dueSoonItems = items.filter(
        (i) => i.daysUntilDue >= 0 && i.daysUntilDue <= 3
    );
    const upcomingItems = items.filter((i) => i.daysUntilDue > 3);

    function renderRow(item: DueItem) {
        const urgencyColor =
            item.daysUntilDue < 0
                ? "#ef4444"
                : item.daysUntilDue <= 3
                    ? "#f59e0b"
                    : "#10b981";
        const urgencyLabel =
            item.daysUntilDue < 0
                ? "OVERDUE"
                : item.daysUntilDue === 0
                    ? "TODAY"
                    : `in ${item.daysUntilDue}d`;

        return `
      <tr>
        <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9;">
          <strong>${item.name}</strong>
          <br><span style="color: #94a3b8; font-size: 12px;">${item.type}</span>
        </td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; text-align: right;">
          <strong>${item.amount}</strong>
        </td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; text-align: right;">
          ${item.dueDate}
        </td>
        <td style="padding: 10px 12px; border-bottom: 1px solid #f1f5f9; text-align: center;">
          <span style="background: ${urgencyColor}15; color: ${urgencyColor}; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600;">
            ${urgencyLabel}
          </span>
        </td>
      </tr>`;
    }

    const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin: 0; padding: 0; background: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
  <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
    
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); border-radius: 12px; padding: 24px; margin-bottom: 20px;">
      <h1 style="color: white; margin: 0; font-size: 20px;">💰 Daily Payment Summary</h1>
      <p style="color: #c7d2fe; margin: 6px 0 0; font-size: 13px;">
        ${new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
      </p>
    </div>

    <!-- Total Due -->
    <div style="background: white; border-radius: 12px; padding: 20px; margin-bottom: 20px; border: 1px solid #e2e8f0; text-align: center;">
      <p style="color: #94a3b8; font-size: 12px; margin: 0; text-transform: uppercase; letter-spacing: 1px;">Total Due (Next 7 Days)</p>
      <p style="font-size: 28px; font-weight: 700; margin: 8px 0 0; color: #1e293b;">${totalDue}</p>
    </div>

    ${overdueItems.length > 0
            ? `
    <!-- Overdue Alert -->
    <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
      <p style="color: #dc2626; font-weight: 600; margin: 0 0 4px;">⚠️ ${overdueItems.length} Overdue Payment${overdueItems.length > 1 ? "s" : ""}</p>
      <p style="color: #991b1b; font-size: 13px; margin: 0;">Please clear these immediately to avoid penalties.</p>
    </div>`
            : ""
        }

    <!-- Payment Table -->
    <div style="background: white; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; margin-bottom: 20px;">
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <thead>
          <tr style="background: #f8fafc;">
            <th style="padding: 10px 12px; text-align: left; color: #64748b; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px;">Payment</th>
            <th style="padding: 10px 12px; text-align: right; color: #64748b; font-size: 11px; text-transform: uppercase;">Amount</th>
            <th style="padding: 10px 12px; text-align: right; color: #64748b; font-size: 11px; text-transform: uppercase;">Due</th>
            <th style="padding: 10px 12px; text-align: center; color: #64748b; font-size: 11px; text-transform: uppercase;">Status</th>
          </tr>
        </thead>
        <tbody>
          ${items.map(renderRow).join("")}
        </tbody>
      </table>
    </div>

    <!-- Footer -->
    <p style="text-align: center; color: #94a3b8; font-size: 11px;">
      Sent by your Finance Tracker · <a href="http://localhost:3000" style="color: #6366f1;">Open Dashboard</a>
    </p>
  </div>
</body>
</html>`;

    const info = await transport.sendMail({
        from: process.env.SMTP_FROM || '"Finance Tracker" <tracker@local.dev>',
        to,
        subject: `💰 ${items.length} payment${items.length !== 1 ? "s" : ""} due — ${totalDue} total`,
        html,
    });

    // For Ethereal, log the preview URL
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
        console.log("📧 Preview email:", previewUrl);
    }

    return { messageId: info.messageId, previewUrl: previewUrl || null };
}
