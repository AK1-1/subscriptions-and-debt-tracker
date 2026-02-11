import { prisma } from "@/lib/prisma";
import { formatCurrency, toNumber } from "@/lib/utils";
import { format, differenceInDays, isBefore, startOfDay } from "date-fns";
import {
  RefreshCw,
  Landmark,
  CreditCard,
  TrendingDown,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Clock,
  IndianRupee,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

/* ---------- helpers ---------- */

function statusDot(dueDate: Date) {
  const today = startOfDay(new Date());
  const diff = differenceInDays(dueDate, today);
  if (diff < 0)
    return { color: "bg-red-500", ring: "ring-red-500/20", label: "Overdue" };
  if (diff <= 3)
    return {
      color: "bg-amber-500",
      ring: "ring-amber-500/20",
      label: `Due in ${diff}d`,
    };
  return {
    color: "bg-emerald-500",
    ring: "ring-emerald-500/20",
    label: `Due in ${diff}d`,
  };
}

/* ---------- page ---------- */

export default async function DashboardPage() {
  const [subscriptions, loans, creditCards, recentPayments] = await Promise.all(
    [
      prisma.subscription.findMany({
        where: { status: { in: ["ACTIVE", "TRIAL"] } },
        orderBy: { nextDueDate: "asc" },
      }),
      prisma.loan.findMany({ orderBy: { nextDueDate: "asc" } }),
      prisma.creditCard.findMany({ orderBy: { nextDueDate: "asc" } }),
      prisma.paymentHistory.findMany({
        orderBy: { paidDate: "desc" },
        take: 10,
      }),
    ]
  );

  /* monthly totals */
  const monthlySubsTotal = subscriptions.reduce((acc, s) => {
    const amt = toNumber(s.amount);
    switch (s.billingCycle) {
      case "WEEKLY":
        return acc + amt * 4.33;
      case "MONTHLY":
        return acc + amt;
      case "QUARTERLY":
        return acc + amt / 3;
      case "HALF_YEARLY":
        return acc + amt / 6;
      case "YEARLY":
        return acc + amt / 12;
      default:
        return acc + amt;
    }
  }, 0);

  const monthlyEmiTotal = loans.reduce(
    (acc, l) => acc + toNumber(l.emiAmount),
    0
  );
  const ccDueTotal = creditCards.reduce(
    (acc, c) => acc + toNumber(c.currentOutstanding),
    0
  );
  const totalMonthly = monthlySubsTotal + monthlyEmiTotal + ccDueTotal;

  const totalLoanOutstanding = loans.reduce(
    (acc, l) => acc + toNumber(l.outstandingBalance),
    0
  );
  const totalCreditLimit = creditCards.reduce(
    (acc, c) => acc + toNumber(c.creditLimit),
    0
  );
  const avgCreditUtilization =
    totalCreditLimit > 0
      ? Math.round((ccDueTotal / totalCreditLimit) * 100)
      : 0;

  /* upcoming payments (next 30 days) */
  type UpcomingItem = {
    id: string;
    name: string;
    type: "subscription" | "loan" | "credit_card";
    amount: number;
    currency: string;
    dueDate: Date;
  };

  const today = startOfDay(new Date());
  const upcoming: UpcomingItem[] = [];

  subscriptions.forEach((s) => {
    upcoming.push({
      id: s.id,
      name: s.name,
      type: "subscription",
      amount: toNumber(s.amount),
      currency: s.currency,
      dueDate: new Date(s.nextDueDate),
    });
  });
  loans.forEach((l) => {
    upcoming.push({
      id: l.id,
      name: l.name,
      type: "loan",
      amount: toNumber(l.emiAmount),
      currency: l.currency,
      dueDate: new Date(l.nextDueDate),
    });
  });
  creditCards.forEach((c) => {
    if (toNumber(c.currentOutstanding) > 0) {
      upcoming.push({
        id: c.id,
        name: c.cardName,
        type: "credit_card",
        amount: toNumber(c.currentOutstanding),
        currency: c.currency,
        dueDate: new Date(c.nextDueDate),
      });
    }
  });

  upcoming.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  const upcomingFiltered = upcoming.filter(
    (u) => differenceInDays(u.dueDate, today) <= 30
  );

  const typeIcons = {
    subscription: RefreshCw,
    loan: Landmark,
    credit_card: CreditCard,
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
          Dashboard
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your financial overview at a glance
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Monthly Outflow */}
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Monthly Outflow
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 dark:bg-red-500/10">
              <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <p className="text-2xl font-bold">{formatCurrency(totalMonthly)}</p>
          <div className="mt-2 flex gap-3 text-xs text-muted-foreground">
            <span>Subs: {formatCurrency(monthlySubsTotal)}</span>
            <span>·</span>
            <span>EMIs: {formatCurrency(monthlyEmiTotal)}</span>
          </div>
        </div>

        {/* Active Subscriptions */}
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Subscriptions
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-500/10">
              <RefreshCw className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <p className="text-2xl font-bold">{subscriptions.length}</p>
          <p className="text-xs text-muted-foreground mt-2">
            {formatCurrency(monthlySubsTotal)}/month
          </p>
        </div>

        {/* Total Loan Outstanding */}
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Loan Outstanding
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-500/10">
              <Landmark className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
          <p className="text-2xl font-bold">
            {formatCurrency(totalLoanOutstanding)}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            {loans.length} active loan{loans.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Credit Utilization */}
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Credit Utilization
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-500/10">
              <CreditCard className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <p className="text-2xl font-bold">{avgCreditUtilization}%</p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-muted">
            <div
              className={`h-1.5 rounded-full transition-all ${avgCreditUtilization < 30
                  ? "bg-emerald-500"
                  : avgCreditUtilization < 70
                    ? "bg-amber-500"
                    : "bg-red-500"
                }`}
              style={{ width: `${Math.min(avgCreditUtilization, 100)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Payments */}
        <div className="lg:col-span-2 rounded-xl border bg-card shadow-sm">
          <div className="flex items-center justify-between p-5 pb-3 border-b">
            <div>
              <h2 className="font-semibold">Upcoming Payments</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Next 30 days
              </p>
            </div>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </div>

          {upcomingFiltered.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">
              <CheckCircle2 className="mx-auto h-8 w-8 mb-2 text-emerald-500" />
              No upcoming payments in the next 30 days.
            </div>
          ) : (
            <div className="divide-y">
              {upcomingFiltered.slice(0, 8).map((item) => {
                const dot = statusDot(item.dueDate);
                const Icon = typeIcons[item.type];
                return (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="flex items-center gap-3 px-5 py-3 hover:bg-muted/50 transition-colors"
                  >
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg bg-muted`}
                    >
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(item.dueDate, "dd MMM yyyy")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">
                        {formatCurrency(item.amount, item.currency)}
                      </p>
                      <div className="flex items-center justify-end gap-1.5 mt-0.5">
                        <span
                          className={`inline-block h-1.5 w-1.5 rounded-full ${dot.color} ring-2 ${dot.ring}`}
                        />
                        <span className="text-[10px] text-muted-foreground">
                          {dot.label}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border bg-card shadow-sm">
          <div className="flex items-center justify-between p-5 pb-3 border-b">
            <div>
              <h2 className="font-semibold">Recent Activity</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Last 10 payments
              </p>
            </div>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </div>

          {recentPayments.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">
              No payment history yet.
            </div>
          ) : (
            <div className="divide-y">
              {recentPayments.map((p) => {
                const isPaid = p.status === "PAID";
                const isMissed = p.status === "MISSED";
                return (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 px-5 py-3"
                  >
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full ${isPaid
                          ? "bg-emerald-100 dark:bg-emerald-500/10"
                          : isMissed
                            ? "bg-red-100 dark:bg-red-500/10"
                            : "bg-amber-100 dark:bg-amber-500/10"
                        }`}
                    >
                      {isPaid ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : isMissed ? (
                        <AlertCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                      ) : (
                        <Clock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium capitalize">
                        {p.referenceType.toLowerCase().replace("_", " ")}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {format(p.paidDate, "dd MMM yyyy")}
                      </p>
                    </div>
                    <p className="text-sm font-semibold">
                      {formatCurrency(p.amountPaid.toString(), p.currency)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/subscriptions"
          className="group flex items-center justify-between rounded-xl border bg-card p-4 shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-500/10">
              <RefreshCw className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-semibold">Manage Subscriptions</p>
              <p className="text-xs text-muted-foreground">
                Add, edit, or cancel
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          href="/credit-cards"
          className="group flex items-center justify-between rounded-xl border bg-card p-4 shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-500/10">
              <CreditCard className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm font-semibold">Credit Cards</p>
              <p className="text-xs text-muted-foreground">
                Track utilization
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
        </Link>

        <Link
          href="/loans"
          className="group flex items-center justify-between rounded-xl border bg-card p-4 shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-500/10">
              <Landmark className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm font-semibold">Loans & EMIs</p>
              <p className="text-xs text-muted-foreground">
                Monitor repayment
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
