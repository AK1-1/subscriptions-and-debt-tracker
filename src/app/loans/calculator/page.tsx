"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { formatCurrency } from "@/lib/utils";
import { Calculator, TrendingDown, IndianRupee, Clock } from "lucide-react";

type AmortEntry = {
    month: number;
    emiPaid: number;
    principalPaid: number;
    interestPaid: number;
    prepayment: number;
    balance: number;
};

function calculateEMI(principal: number, annualRate: number, tenureMonths: number): number {
    if (annualRate === 0) return principal / tenureMonths;
    const r = annualRate / 12 / 100;
    const n = tenureMonths;
    return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

function buildAmortization(
    principal: number,
    annualRate: number,
    tenureMonths: number,
    monthlyPrepayment: number,
    lumpSumMonth: number,
    lumpSumAmount: number
): AmortEntry[] {
    const r = annualRate / 12 / 100;
    const emi = calculateEMI(principal, annualRate, tenureMonths);
    const schedule: AmortEntry[] = [];
    let balance = principal;

    for (let m = 1; m <= tenureMonths && balance > 0.01; m++) {
        const interest = balance * r;
        let principalComponent = emi - interest;
        let prepayment = monthlyPrepayment;

        if (m === lumpSumMonth) {
            prepayment += lumpSumAmount;
        }

        // Don't overpay
        if (principalComponent + prepayment > balance) {
            principalComponent = balance;
            prepayment = 0;
        }

        balance = Math.max(0, balance - principalComponent - prepayment);

        schedule.push({
            month: m,
            emiPaid: Math.min(emi, interest + principalComponent),
            principalPaid: principalComponent,
            interestPaid: interest,
            prepayment,
            balance,
        });

        if (balance <= 0) break;
    }

    return schedule;
}

export default function EMICalculatorPage() {
    const [principal, setPrincipal] = useState("3500000");
    const [rate, setRate] = useState("8.5");
    const [tenure, setTenure] = useState("240");

    // Prepayment
    const [showPrepayment, setShowPrepayment] = useState(false);
    const [monthlyExtra, setMonthlyExtra] = useState("0");
    const [lumpSumMonth, setLumpSumMonth] = useState("12");
    const [lumpSumAmount, setLumpSumAmount] = useState("0");

    const [showSchedule, setShowSchedule] = useState(false);

    const p = parseFloat(principal) || 0;
    const r = parseFloat(rate) || 0;
    const t = parseInt(tenure) || 0;
    const extra = showPrepayment ? parseFloat(monthlyExtra) || 0 : 0;
    const lsMonth = showPrepayment ? parseInt(lumpSumMonth) || 0 : 0;
    const lsAmount = showPrepayment ? parseFloat(lumpSumAmount) || 0 : 0;

    const emi = useMemo(() => (p > 0 && t > 0 ? calculateEMI(p, r, t) : 0), [p, r, t]);

    const schedule = useMemo(
        () => (p > 0 && t > 0 ? buildAmortization(p, r, t, extra, lsMonth, lsAmount) : []),
        [p, r, t, extra, lsMonth, lsAmount]
    );

    const baseSchedule = useMemo(
        () => (p > 0 && t > 0 ? buildAmortization(p, r, t, 0, 0, 0) : []),
        [p, r, t]
    );

    const totalInterest = schedule.reduce((s, e) => s + e.interestPaid, 0);
    const totalPaid = schedule.reduce((s, e) => s + e.emiPaid + e.prepayment, 0);
    const actualMonths = schedule.length;

    const baseInterest = baseSchedule.reduce((s, e) => s + e.interestPaid, 0);
    const baseMonths = baseSchedule.length;

    const interestSaved = baseInterest - totalInterest;
    const monthsSaved = baseMonths - actualMonths;

    return (
        <div className="p-4 md:p-6 lg:p-8 max-w-5xl mx-auto">
            <div className="mb-6">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                    EMI Calculator
                </h1>
                <p className="text-muted-foreground text-sm mt-1">
                    Calculate EMIs, view amortization schedule, and simulate prepayments
                </p>
            </div>

            {/* Input Section */}
            <div className="grid md:grid-cols-2 gap-6">
                <div className="rounded-xl border bg-card p-5 shadow-sm space-y-5">
                    <h2 className="font-semibold flex items-center gap-2">
                        <Calculator className="h-4 w-4" />
                        Loan Details
                    </h2>

                    <div className="grid gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="principal">Principal Amount (₹)</Label>
                            <Input
                                id="principal"
                                type="number"
                                value={principal}
                                onChange={(e) => setPrincipal(e.target.value)}
                                placeholder="3500000"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                                <Label htmlFor="rate">Interest Rate (% p.a.)</Label>
                                <Input
                                    id="rate"
                                    type="number"
                                    step="0.01"
                                    value={rate}
                                    onChange={(e) => setRate(e.target.value)}
                                    placeholder="8.5"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="tenure">Tenure (months)</Label>
                                <Input
                                    id="tenure"
                                    type="number"
                                    value={tenure}
                                    onChange={(e) => setTenure(e.target.value)}
                                    placeholder="240"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Prepayment Toggle */}
                    <div className="border-t pt-4 mt-4">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <p className="font-medium text-sm">Prepayment Simulator</p>
                                <p className="text-xs text-muted-foreground">
                                    See impact of extra payments
                                </p>
                            </div>
                            <Switch
                                checked={showPrepayment}
                                onCheckedChange={setShowPrepayment}
                            />
                        </div>

                        {showPrepayment && (
                            <div className="grid gap-3 animate-in fade-in-0 slide-in-from-top-2">
                                <div className="grid gap-2">
                                    <Label>Monthly Extra Payment (₹)</Label>
                                    <Input
                                        type="number"
                                        value={monthlyExtra}
                                        onChange={(e) => setMonthlyExtra(e.target.value)}
                                        placeholder="5000"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="grid gap-2">
                                        <Label>Lump Sum Month</Label>
                                        <Input
                                            type="number"
                                            value={lumpSumMonth}
                                            onChange={(e) => setLumpSumMonth(e.target.value)}
                                            placeholder="12"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Lump Sum Amount (₹)</Label>
                                        <Input
                                            type="number"
                                            value={lumpSumAmount}
                                            onChange={(e) => setLumpSumAmount(e.target.value)}
                                            placeholder="200000"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Results */}
                <div className="space-y-4">
                    <div className="rounded-xl border bg-gradient-to-br from-indigo-500 to-purple-600 p-5 text-white shadow-lg">
                        <p className="text-sm text-indigo-100 uppercase tracking-wider">
                            Monthly EMI
                        </p>
                        <p className="text-3xl font-bold mt-1">
                            {formatCurrency(emi)}
                        </p>
                        <p className="text-xs text-indigo-200 mt-2">
                            {Math.floor(t / 12)} years {t % 12} months tenure
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-xl border bg-card p-4 shadow-sm">
                            <div className="flex items-center gap-2 mb-1">
                                <IndianRupee className="h-3.5 w-3.5 text-muted-foreground" />
                                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                                    Total Interest
                                </p>
                            </div>
                            <p className="text-xl font-bold text-red-600 dark:text-red-400">
                                {formatCurrency(totalInterest)}
                            </p>
                        </div>
                        <div className="rounded-xl border bg-card p-4 shadow-sm">
                            <div className="flex items-center gap-2 mb-1">
                                <IndianRupee className="h-3.5 w-3.5 text-muted-foreground" />
                                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                                    Total Payment
                                </p>
                            </div>
                            <p className="text-xl font-bold">
                                {formatCurrency(totalPaid)}
                            </p>
                        </div>
                    </div>

                    {/* Principal vs Interest breakdown bar */}
                    <div className="rounded-xl border bg-card p-4 shadow-sm">
                        <p className="text-xs text-muted-foreground mb-2">
                            Principal vs Interest Breakdown
                        </p>
                        <div className="h-4 w-full rounded-full overflow-hidden flex bg-muted">
                            <div
                                className="bg-indigo-500 transition-all"
                                style={{
                                    width: `${totalPaid > 0 ? ((totalPaid - totalInterest) / totalPaid) * 100 : 0}%`,
                                }}
                            />
                            <div
                                className="bg-red-400 transition-all"
                                style={{
                                    width: `${totalPaid > 0 ? (totalInterest / totalPaid) * 100 : 0}%`,
                                }}
                            />
                        </div>
                        <div className="flex justify-between mt-2 text-xs">
                            <span className="flex items-center gap-1">
                                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                                Principal: {formatCurrency(p)}
                            </span>
                            <span className="flex items-center gap-1">
                                <span className="h-2 w-2 rounded-full bg-red-400" />
                                Interest: {formatCurrency(totalInterest)}
                            </span>
                        </div>
                    </div>

                    {/* Prepayment savings */}
                    {showPrepayment && (extra > 0 || lsAmount > 0) && (
                        <div className="rounded-xl border bg-emerald-50 dark:bg-emerald-500/10 p-4 shadow-sm">
                            <div className="flex items-center gap-2 mb-2">
                                <TrendingDown className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                <p className="font-medium text-sm text-emerald-700 dark:text-emerald-400">
                                    Prepayment Savings
                                </p>
                            </div>
                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div>
                                    <p className="text-muted-foreground text-xs">Interest Saved</p>
                                    <p className="font-bold text-emerald-700 dark:text-emerald-400">
                                        {formatCurrency(interestSaved)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs">Time Saved</p>
                                    <p className="font-bold text-emerald-700 dark:text-emerald-400">
                                        {monthsSaved} months ({Math.floor(monthsSaved / 12)}y {monthsSaved % 12}m)
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs">Original Duration</p>
                                    <p className="font-medium">{baseMonths} months</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs">New Duration</p>
                                    <p className="font-medium">{actualMonths} months</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Amortization Schedule */}
            <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Amortization Schedule
                    </h2>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowSchedule(!showSchedule)}
                    >
                        {showSchedule ? "Hide Schedule" : "Show Schedule"}
                    </Button>
                </div>

                {showSchedule && schedule.length > 0 && (
                    <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                                        <th className="text-left p-3">Month</th>
                                        <th className="text-right p-3">EMI</th>
                                        <th className="text-right p-3">Principal</th>
                                        <th className="text-right p-3">Interest</th>
                                        {showPrepayment && <th className="text-right p-3">Prepayment</th>}
                                        <th className="text-right p-3">Balance</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {schedule.map((row) => (
                                        <tr
                                            key={row.month}
                                            className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                                        >
                                            <td className="p-3 font-medium">{row.month}</td>
                                            <td className="text-right p-3">
                                                {formatCurrency(row.emiPaid)}
                                            </td>
                                            <td className="text-right p-3 text-indigo-600 dark:text-indigo-400">
                                                {formatCurrency(row.principalPaid)}
                                            </td>
                                            <td className="text-right p-3 text-red-600 dark:text-red-400">
                                                {formatCurrency(row.interestPaid)}
                                            </td>
                                            {showPrepayment && (
                                                <td className="text-right p-3 text-emerald-600 dark:text-emerald-400">
                                                    {row.prepayment > 0
                                                        ? formatCurrency(row.prepayment)
                                                        : "—"}
                                                </td>
                                            )}
                                            <td className="text-right p-3 font-medium">
                                                {formatCurrency(row.balance)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
