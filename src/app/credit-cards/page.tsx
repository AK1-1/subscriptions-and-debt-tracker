import { prisma } from "@/lib/prisma";
import { CreditCardsList } from "@/components/credit-cards/CreditCardsList";

export default async function CreditCardsPage() {
  const cards = await prisma.creditCard.findMany({
    orderBy: { nextDueDate: "asc" },
  });

  const serialized = cards.map((c) => ({
    ...c,
    creditLimit: c.creditLimit.toString(),
    currentOutstanding: c.currentOutstanding.toString(),
    minimumDue: c.minimumDue.toString(),
    interestRateApr: c.interestRateApr.toString(),
    annualFee: c.annualFee.toString(),
    nextDueDate: c.nextDueDate.toISOString(),
    billingCycleStart: c.billingCycleStart?.toISOString() ?? null,
    billingCycleEnd: c.billingCycleEnd?.toISOString() ?? null,
    annualFeeDueDate: c.annualFeeDueDate?.toISOString() ?? null,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  }));

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
          Credit Cards
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Monitor your credit card dues and utilization
        </p>
      </div>

      <CreditCardsList cards={serialized as never} />
    </div>
  );
}
