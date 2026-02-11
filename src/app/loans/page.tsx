import { prisma } from "@/lib/prisma";
import { LoansList } from "@/components/loans/LoansList";
import Link from "next/link";
import { Calculator } from "lucide-react";

export default async function LoansPage() {
  const loans = await prisma.loan.findMany({
    orderBy: { nextDueDate: "asc" },
  });

  const serialized = loans.map((l) => ({
    ...l,
    principalAmount: l.principalAmount.toString(),
    outstandingBalance: l.outstandingBalance.toString(),
    interestRate: l.interestRate.toString(),
    emiAmount: l.emiAmount.toString(),
    nextDueDate: l.nextDueDate.toISOString(),
    createdAt: l.createdAt.toISOString(),
    updatedAt: l.updatedAt.toISOString(),
  }));

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Loans & EMIs
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Track loans, EMIs, and repayment progress
          </p>
        </div>
        <Link
          href="/loans/calculator"
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:opacity-90 transition-opacity"
        >
          <Calculator className="h-4 w-4" />
          EMI Calculator
        </Link>
      </div>

      <LoansList loans={serialized as never} />
    </div>
  );
}
