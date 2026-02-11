import { prisma } from "@/lib/prisma";
import { toNumber, formatCurrency } from "@/lib/utils";
import { differenceInDays, startOfDay, format } from "date-fns";
import { ReminderActions } from "@/components/reminders/ReminderActions";
import {
    Bell,
    AlertTriangle,
    Clock,
    CheckCircle2,
    RefreshCw,
    Landmark,
    CreditCard,
} from "lucide-react";

export default async function RemindersPage() {
    const today = startOfDay(new Date());

    const [subscriptions, loans, creditCards] = await Promise.all([
        prisma.subscription.findMany({
            where: { status: { in: ["ACTIVE", "TRIAL"] } },
            orderBy: { nextDueDate: "asc" },
        }),
        prisma.loan.findMany({ orderBy: { nextDueDate: "asc" } }),
        prisma.creditCard.findMany({ orderBy: { nextDueDate: "asc" } }),
    ]);

    type DueItem = {
        id: string;
        name: string;
        type: "subscription" | "loan" | "credit_card";
        typeLabel: string;
        amount: number;
        currency: string;
        dueDate: Date;
        daysUntilDue: number;
    };

    const allItems: DueItem[] = [];

    subscriptions.forEach((s) => {
        allItems.push({
            id: s.id,
            name: s.name,
            type: "subscription",
            typeLabel: "Subscription",
            amount: toNumber(s.amount),
            currency: s.currency,
            dueDate: s.nextDueDate,
            daysUntilDue: differenceInDays(s.nextDueDate, today),
        });
    });

    loans.forEach((l) => {
        allItems.push({
            id: l.id,
            name: l.name,
            type: "loan",
            typeLabel: "Loan EMI",
            amount: toNumber(l.emiAmount),
            currency: l.currency,
            dueDate: l.nextDueDate,
            daysUntilDue: differenceInDays(l.nextDueDate, today),
        });
    });

    creditCards.forEach((c) => {
        const outstanding = toNumber(c.currentOutstanding);
        if (outstanding > 0) {
            allItems.push({
                id: c.id,
                name: c.cardName,
                type: "credit_card",
                typeLabel: "Credit Card",
                amount: outstanding,
                currency: c.currency,
                dueDate: c.nextDueDate,
                daysUntilDue: differenceInDays(c.nextDueDate, today),
            });
        }
    });

    allItems.sort((a, b) => a.daysUntilDue - b.daysUntilDue);

    const overdue = allItems.filter((i) => i.daysUntilDue < 0);
    const dueSoon = allItems.filter(
        (i) => i.daysUntilDue >= 0 && i.daysUntilDue <= 3
    );
    const upcoming = allItems.filter(
        (i) => i.daysUntilDue > 3 && i.daysUntilDue <= 14
    );
    const later = allItems.filter((i) => i.daysUntilDue > 14);

    const typeIcons = {
        subscription: RefreshCw,
        loan: Landmark,
        credit_card: CreditCard,
    };

    function renderSection(
        title: string,
        items: DueItem[],
        dotColor: string,
        bgColor: string
    ) {
        if (items.length === 0) return null;
        return (
            <div className="space-y-2">
                <h3 className="text-sm font-semibold flex items-center gap-2 px-1">
                    <span
                        className={`h-2 w-2 rounded-full ${dotColor}`}
                    />
                    {title}
                    <span className="text-xs text-muted-foreground font-normal">
                        ({items.length})
                    </span>
                </h3>
                <div className="space-y-2">
                    {items.map((item) => {
                        const Icon = typeIcons[item.type];
                        const whatsappText = encodeURIComponent(
                            `Hi! Reminder: "${item.name}" payment of ${formatCurrency(item.amount, item.currency)} is due on ${format(item.dueDate, "dd MMM yyyy")}. Please process this at your earliest convenience.`
                        );
                        const whatsappUrl = `https://wa.me/?text=${whatsappText}`;

                        return (
                            <div
                                key={`${item.type}-${item.id}`}
                                className={`flex items-center gap-3 rounded-xl border p-4 ${bgColor} shadow-sm`}
                            >
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted shrink-0">
                                    <Icon className="h-4 w-4 text-muted-foreground" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">{item.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {item.typeLabel} · {format(item.dueDate, "dd MMM yyyy")}
                                    </p>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className="text-sm font-semibold">
                                        {formatCurrency(item.amount, item.currency)}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground">
                                        {item.daysUntilDue < 0
                                            ? `${Math.abs(item.daysUntilDue)}d overdue`
                                            : item.daysUntilDue === 0
                                                ? "Due today"
                                                : `in ${item.daysUntilDue}d`}
                                    </p>
                                </div>
                                <a
                                    href={whatsappUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 transition-colors shrink-0"
                                    title="Send WhatsApp Reminder"
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                                        fill="currentColor"
                                    >
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                    </svg>
                                </a>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-6 lg:p-8 max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                        Reminders
                    </h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        Upcoming payments and notification controls
                    </p>
                </div>
                <ReminderActions />
            </div>

            {/* Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                <div className="rounded-xl border bg-card p-3 shadow-sm text-center">
                    <AlertTriangle className="h-4 w-4 mx-auto text-red-500 mb-1" />
                    <p className="text-lg font-bold text-red-600 dark:text-red-400">
                        {overdue.length}
                    </p>
                    <p className="text-[10px] text-muted-foreground uppercase">Overdue</p>
                </div>
                <div className="rounded-xl border bg-card p-3 shadow-sm text-center">
                    <Clock className="h-4 w-4 mx-auto text-amber-500 mb-1" />
                    <p className="text-lg font-bold text-amber-600 dark:text-amber-400">
                        {dueSoon.length}
                    </p>
                    <p className="text-[10px] text-muted-foreground uppercase">Due Soon</p>
                </div>
                <div className="rounded-xl border bg-card p-3 shadow-sm text-center">
                    <Bell className="h-4 w-4 mx-auto text-blue-500 mb-1" />
                    <p className="text-lg font-bold">{upcoming.length}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">
                        This Week
                    </p>
                </div>
                <div className="rounded-xl border bg-card p-3 shadow-sm text-center">
                    <CheckCircle2 className="h-4 w-4 mx-auto text-emerald-500 mb-1" />
                    <p className="text-lg font-bold">{later.length}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">Later</p>
                </div>
            </div>

            {/* Sections */}
            <div className="space-y-6">
                {renderSection(
                    "Overdue",
                    overdue,
                    "bg-red-500",
                    "bg-red-50/50 dark:bg-red-500/5"
                )}
                {renderSection(
                    "Due in 1-3 Days",
                    dueSoon,
                    "bg-amber-500",
                    "bg-amber-50/50 dark:bg-amber-500/5"
                )}
                {renderSection(
                    "Upcoming (4-14 Days)",
                    upcoming,
                    "bg-blue-500",
                    "bg-card"
                )}
                {renderSection(
                    "Later",
                    later,
                    "bg-emerald-500",
                    "bg-card"
                )}

                {allItems.length === 0 && (
                    <div className="rounded-xl border bg-card p-12 text-center shadow-sm">
                        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500 mb-3" />
                        <h2 className="font-semibold text-lg">All Clear! 🎉</h2>
                        <p className="text-sm text-muted-foreground">
                            No upcoming payments to worry about.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
