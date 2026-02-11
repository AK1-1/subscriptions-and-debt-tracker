import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/utils";
import { AnalyticsCharts } from "@/components/analytics/AnalyticsCharts";
import { addMonths, format } from "date-fns";
import { BarChart3 } from "lucide-react";

const CATEGORY_LABELS: Record<string, string> = {
  STREAMING: "Streaming",
  SOFTWARE: "Software",
  CLOUD: "Cloud",
  TELECOM: "Telecom",
  INSURANCE: "Insurance",
  FITNESS: "Fitness",
  NEWS: "News",
  FINANCE: "Finance",
  GAMING: "Gaming",
  EDUCATION: "Education",
  OTHER: "Other",
};

const CATEGORY_COLORS: Record<string, string> = {
  Streaming: "#6366f1",
  Software: "#8b5cf6",
  Cloud: "#06b6d4",
  Telecom: "#f59e0b",
  Insurance: "#10b981",
  Fitness: "#ef4444",
  News: "#ec4899",
  Finance: "#14b8a6",
  Gaming: "#f97316",
  Education: "#3b82f6",
  Other: "#94a3b8",
};

export default async function AnalyticsPage() {
  const [subscriptions, loans, creditCards, paymentCount] = await Promise.all([
    prisma.subscription.findMany({
      where: { status: { in: ["ACTIVE", "TRIAL"] } },
    }),
    prisma.loan.findMany(),
    prisma.creditCard.findMany(),
    prisma.paymentHistory.count(),
  ]);

  // -- Category breakdown (subscriptions only) --
  const categoryMap = new Map<string, number>();
  subscriptions.forEach((s) => {
    const label = CATEGORY_LABELS[s.category] ?? "Other";
    const monthlyAmt = (() => {
      const amt = toNumber(s.amount);
      switch (s.billingCycle) {
        case "WEEKLY": return amt * 4.33;
        case "MONTHLY": return amt;
        case "QUARTERLY": return amt / 3;
        case "HALF_YEARLY": return amt / 6;
        case "YEARLY": return amt / 12;
        default: return amt;
      }
    })();
    categoryMap.set(label, (categoryMap.get(label) ?? 0) + monthlyAmt);
  });

  const categoryData = Array.from(categoryMap.entries())
    .map(([name, value]) => ({
      name,
      value: Math.round(value),
      color: CATEGORY_COLORS[name] ?? "#94a3b8",
    }))
    .sort((a, b) => b.value - a.value);

  // -- Outflow split --
  const monthlySubsTotal = subscriptions.reduce((acc, s) => {
    const amt = toNumber(s.amount);
    switch (s.billingCycle) {
      case "WEEKLY": return acc + amt * 4.33;
      case "MONTHLY": return acc + amt;
      case "QUARTERLY": return acc + amt / 3;
      case "HALF_YEARLY": return acc + amt / 6;
      case "YEARLY": return acc + amt / 12;
      default: return acc + amt;
    }
  }, 0);

  const monthlyEmi = loans.reduce(
    (acc, l) => acc + toNumber(l.emiAmount),
    0
  );

  const ccOutstanding = creditCards.reduce(
    (acc, c) => acc + toNumber(c.currentOutstanding),
    0
  );

  const outflowData = [
    { name: "Subscriptions", value: Math.round(monthlySubsTotal), color: "#6366f1" },
    { name: "Loan EMIs", value: Math.round(monthlyEmi), color: "#f59e0b" },
    { name: "Credit Cards", value: Math.round(ccOutstanding), color: "#8b5cf6" },
  ];

  // -- Monthly trend (projected 12 months) --
  const now = new Date();
  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const month = addMonths(now, i);
    return {
      month: format(month, "MMM yy"),
      subscriptions: Math.round(monthlySubsTotal),
      emis: Math.round(monthlyEmi),
      creditCards: i === 0 ? Math.round(ccOutstanding) : 0, // CC outstanding only for current month
    };
  });

  const totalMonthly = monthlySubsTotal + monthlyEmi + ccOutstanding;

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
          Analytics
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Spending breakdown and financial trends
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            Monthly Outflow
          </p>
          <p className="text-xl font-bold mt-1">
            ₹{totalMonthly.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            Active Subs
          </p>
          <p className="text-xl font-bold mt-1">{subscriptions.length}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            Active Loans
          </p>
          <p className="text-xl font-bold mt-1">{loans.length}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            Total Payments
          </p>
          <p className="text-xl font-bold mt-1">{paymentCount}</p>
        </div>
      </div>

      <AnalyticsCharts
        categoryData={categoryData}
        outflowData={outflowData}
        monthlyData={monthlyData}
      />
    </div>
  );
}
