"use server";

import { prisma } from "@/lib/prisma";

export async function exportAllData() {
    const [subscriptions, loans, creditCards, paymentHistory, reminders] =
        await Promise.all([
            prisma.subscription.findMany(),
            prisma.loan.findMany(),
            prisma.creditCard.findMany(),
            prisma.paymentHistory.findMany(),
            prisma.reminder.findMany(),
        ]);

    // Serialize Decimal fields to strings for JSON
    const data = {
        exportedAt: new Date().toISOString(),
        version: "1.0",
        subscriptions: subscriptions.map((s) => ({
            ...s,
            amount: s.amount.toString(),
        })),
        loans: loans.map((l) => ({
            ...l,
            principalAmount: l.principalAmount.toString(),
            outstandingBalance: l.outstandingBalance.toString(),
            interestRate: l.interestRate.toString(),
            emiAmount: l.emiAmount.toString(),
        })),
        creditCards: creditCards.map((c) => ({
            ...c,
            creditLimit: c.creditLimit.toString(),
            currentOutstanding: c.currentOutstanding.toString(),
            minimumDue: c.minimumDue.toString(),
            interestRateApr: c.interestRateApr.toString(),
            annualFee: c.annualFee.toString(),
        })),
        paymentHistory: paymentHistory.map((p) => ({
            ...p,
            amountPaid: p.amountPaid.toString(),
            lateFee: p.lateFee?.toString() ?? null,
        })),
        reminders,
    };

    return data;
}

export async function deleteAllData() {
    // Delete in dependency order
    await prisma.$transaction([
        prisma.reminder.deleteMany(),
        prisma.paymentHistory.deleteMany(),
        prisma.subscription.deleteMany(),
        prisma.loan.deleteMany(),
        prisma.creditCard.deleteMany(),
    ]);

    return { success: true };
}

export async function importData(jsonString: string) {
    const data = JSON.parse(jsonString);

    // Validate structure
    if (!data.version || !data.subscriptions) {
        throw new Error("Invalid export file format");
    }

    // Clear existing data first
    await prisma.$transaction([
        prisma.reminder.deleteMany(),
        prisma.paymentHistory.deleteMany(),
        prisma.subscription.deleteMany(),
        prisma.loan.deleteMany(),
        prisma.creditCard.deleteMany(),
    ]);

    // Import new data
    await prisma.$transaction(async (tx) => {
        if (data.subscriptions?.length > 0) {
            for (const s of data.subscriptions) {
                await tx.subscription.create({
                    data: {
                        id: s.id,
                        name: s.name,
                        category: s.category,
                        amount: parseFloat(s.amount),
                        currency: s.currency,
                        billingCycle: s.billingCycle,
                        customCycleDays: s.customCycleDays,
                        nextDueDate: new Date(s.nextDueDate),
                        autoRenew: s.autoRenew,
                        paymentMethod: s.paymentMethod,
                        status: s.status,
                        trialEndDate: s.trialEndDate ? new Date(s.trialEndDate) : null,
                        notes: s.notes,
                        logoUrl: s.logoUrl,
                        remindBeforeDays: s.remindBeforeDays,
                    },
                });
            }
        }

        if (data.loans?.length > 0) {
            for (const l of data.loans) {
                await tx.loan.create({
                    data: {
                        id: l.id,
                        name: l.name,
                        type: l.type,
                        lender: l.lender,
                        principalAmount: parseFloat(l.principalAmount),
                        outstandingBalance: parseFloat(l.outstandingBalance),
                        interestRate: parseFloat(l.interestRate),
                        interestType: l.interestType,
                        emiAmount: parseFloat(l.emiAmount),
                        tenureMonths: l.tenureMonths,
                        monthsRemaining: l.monthsRemaining,
                        emiDueDate: l.emiDueDate,
                        nextDueDate: new Date(l.nextDueDate),
                        currency: l.currency,
                        paymentMethod: l.paymentMethod,
                        autoDebit: l.autoDebit,
                        prepaymentAllowed: l.prepaymentAllowed,
                        notes: l.notes,
                        remindBeforeDays: l.remindBeforeDays,
                    },
                });
            }
        }

        if (data.creditCards?.length > 0) {
            for (const c of data.creditCards) {
                await tx.creditCard.create({
                    data: {
                        id: c.id,
                        cardName: c.cardName,
                        issuer: c.issuer,
                        cardLastFour: c.cardLastFour,
                        creditLimit: parseFloat(c.creditLimit),
                        currentOutstanding: parseFloat(c.currentOutstanding),
                        minimumDue: parseFloat(c.minimumDue),
                        statementDate: c.statementDate,
                        dueDate: c.dueDate,
                        nextDueDate: new Date(c.nextDueDate),
                        billingCycleStart: c.billingCycleStart
                            ? new Date(c.billingCycleStart)
                            : null,
                        billingCycleEnd: c.billingCycleEnd
                            ? new Date(c.billingCycleEnd)
                            : null,
                        interestRateApr: parseFloat(c.interestRateApr),
                        currency: c.currency,
                        rewardPointsBalance: c.rewardPointsBalance,
                        annualFee: parseFloat(c.annualFee),
                        annualFeeDueDate: c.annualFeeDueDate
                            ? new Date(c.annualFeeDueDate)
                            : null,
                        notes: c.notes,
                        remindBeforeDays: c.remindBeforeDays,
                    },
                });
            }
        }

        if (data.paymentHistory?.length > 0) {
            for (const p of data.paymentHistory) {
                await tx.paymentHistory.create({
                    data: {
                        id: p.id,
                        referenceType: p.referenceType,
                        referenceId: p.referenceId,
                        amountPaid: parseFloat(p.amountPaid),
                        currency: p.currency,
                        paidDate: new Date(p.paidDate),
                        paymentMethod: p.paymentMethod,
                        status: p.status,
                        lateFee: p.lateFee ? parseFloat(p.lateFee) : undefined,
                        notes: p.notes,
                    },
                });
            }
        }
    });

    return { success: true };
}
