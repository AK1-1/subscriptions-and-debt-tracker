import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNumber, formatCurrency } from "@/lib/utils";
import { sendDailySummaryEmail } from "@/lib/email";
import { differenceInDays, startOfDay, format } from "date-fns";

export async function GET(request: Request) {
    // Optional: protect with a secret token
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");
    const expectedToken = process.env.CRON_SECRET;

    if (expectedToken && token !== expectedToken) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const recipientEmail =
        process.env.NOTIFICATION_EMAIL || "user@example.com";

    try {
        const today = startOfDay(new Date());

        const [subscriptions, loans, creditCards] = await Promise.all([
            prisma.subscription.findMany({
                where: { status: { in: ["ACTIVE", "TRIAL"] } },
            }),
            prisma.loan.findMany(),
            prisma.creditCard.findMany(),
        ]);

        type DueItem = {
            name: string;
            type: "Subscription" | "Loan EMI" | "Credit Card";
            amount: string;
            dueDate: string;
            daysUntilDue: number;
        };

        const items: DueItem[] = [];

        // Subscriptions due within 7 days (or overdue)
        subscriptions.forEach((s) => {
            const days = differenceInDays(s.nextDueDate, today);
            if (days <= 7) {
                items.push({
                    name: s.name,
                    type: "Subscription",
                    amount: formatCurrency(toNumber(s.amount), s.currency),
                    dueDate: format(s.nextDueDate, "dd MMM"),
                    daysUntilDue: days,
                });
            }
        });

        // Loans due within 7 days
        loans.forEach((l) => {
            const days = differenceInDays(l.nextDueDate, today);
            if (days <= 7) {
                items.push({
                    name: l.name,
                    type: "Loan EMI",
                    amount: formatCurrency(toNumber(l.emiAmount), l.currency),
                    dueDate: format(l.nextDueDate, "dd MMM"),
                    daysUntilDue: days,
                });
            }
        });

        // Credit Cards due within 7 days
        creditCards.forEach((c) => {
            const outstanding = toNumber(c.currentOutstanding);
            if (outstanding > 0) {
                const days = differenceInDays(c.nextDueDate, today);
                if (days <= 7) {
                    items.push({
                        name: c.cardName,
                        type: "Credit Card",
                        amount: formatCurrency(outstanding, c.currency),
                        dueDate: format(c.nextDueDate, "dd MMM"),
                        daysUntilDue: days,
                    });
                }
            }
        });

        // Sort: overdue first, then by due date
        items.sort((a, b) => a.daysUntilDue - b.daysUntilDue);

        if (items.length === 0) {
            return NextResponse.json({
                success: true,
                message: "No payments due in the next 7 days. No email sent.",
                itemCount: 0,
            });
        }

        // Calculate total
        // We use INR for the total since it's the primary currency
        const totalDueINR = [
            ...subscriptions.filter(
                (s) => differenceInDays(s.nextDueDate, today) <= 7
            ),
        ].reduce((acc, s) => acc + toNumber(s.amount), 0)
            +
            loans
                .filter((l) => differenceInDays(l.nextDueDate, today) <= 7)
                .reduce((acc, l) => acc + toNumber(l.emiAmount), 0)
            +
            creditCards
                .filter(
                    (c) =>
                        toNumber(c.currentOutstanding) > 0 &&
                        differenceInDays(c.nextDueDate, today) <= 7
                )
                .reduce((acc, c) => acc + toNumber(c.currentOutstanding), 0);

        const result = await sendDailySummaryEmail(
            recipientEmail,
            items,
            formatCurrency(totalDueINR)
        );

        return NextResponse.json({
            success: true,
            message: `Email sent to ${recipientEmail}`,
            itemCount: items.length,
            messageId: result.messageId,
            previewUrl: result.previewUrl,
        });
    } catch (error) {
        console.error("Cron daily error:", error);
        return NextResponse.json(
            { error: "Failed to send daily summary" },
            { status: 500 }
        );
    }
}
