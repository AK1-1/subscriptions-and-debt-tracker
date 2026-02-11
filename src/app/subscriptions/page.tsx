import { prisma } from "@/lib/prisma";
import { SubscriptionsList } from "@/components/subscriptions/SubscriptionsList";

export default async function SubscriptionsPage() {
  const subscriptions = await prisma.subscription.findMany({
    orderBy: { nextDueDate: "asc" },
  });

  // Serialize for client component
  const serialized = subscriptions.map((s) => ({
    ...s,
    amount: s.amount.toString(),
    nextDueDate: s.nextDueDate.toISOString(),
    trialEndDate: s.trialEndDate ? s.trialEndDate.toISOString() : null,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  }));

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
          Subscriptions
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your recurring subscriptions and trials
        </p>
      </div>

      <SubscriptionsList subscriptions={serialized as never} />
    </div>
  );
}
