"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogClose,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { formatCurrency, toNumber } from "@/lib/utils";
import {
    LOAN_TYPE_LABELS,
    INTEREST_TYPE_LABELS,
    PAYMENT_METHOD_LABELS,
    INDIAN_LOAN_LENDERS,
} from "@/lib/constants";
import { createLoan, updateLoan, deleteLoan } from "@/actions/loan-actions";
import { format } from "date-fns";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Landmark } from "lucide-react";

type LoanData = {
    id: string;
    name: string;
    type: string;
    lender: string;
    principalAmount: { toString: () => string };
    outstandingBalance: { toString: () => string };
    interestRate: { toString: () => string };
    interestType: string;
    emiAmount: { toString: () => string };
    tenureMonths: number;
    monthsRemaining: number;
    emiDueDate: number;
    nextDueDate: Date;
    currency: string;
    paymentMethod: string | null;
    autoDebit: boolean;
    prepaymentAllowed: boolean;
    notes: string | null;
    remindBeforeDays: number;
};

const defaultFormData = {
    name: "",
    type: "PERSONAL_LOAN" as string,
    lender: "",
    principalAmount: "",
    outstandingBalance: "",
    interestRate: "",
    interestType: "REDUCING_BALANCE",
    emiAmount: "",
    tenureMonths: "",
    monthsRemaining: "",
    emiDueDate: "",
    nextDueDate: "",
    currency: "INR",
    paymentMethod: "" as string,
    autoDebit: false,
    prepaymentAllowed: true,
    notes: "",
    remindBeforeDays: "3",
};

export function LoansList({ loans }: { loans: LoanData[] }) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [formData, setFormData] = useState(defaultFormData);

    const totalOutstanding = loans.reduce(
        (acc, l) => acc + toNumber(l.outstandingBalance),
        0
    );
    const totalEmi = loans.reduce(
        (acc, l) => acc + toNumber(l.emiAmount),
        0
    );
    const totalPrincipal = loans.reduce(
        (acc, l) => acc + toNumber(l.principalAmount),
        0
    );
    const overallPaidPct =
        totalPrincipal > 0
            ? Math.round(((totalPrincipal - totalOutstanding) / totalPrincipal) * 100)
            : 0;

    function openAdd() {
        setEditingId(null);
        setFormData(defaultFormData);
        setDialogOpen(true);
    }

    function openEdit(loan: LoanData) {
        setEditingId(loan.id);
        setFormData({
            name: loan.name,
            type: loan.type,
            lender: loan.lender,
            principalAmount: loan.principalAmount.toString(),
            outstandingBalance: loan.outstandingBalance.toString(),
            interestRate: loan.interestRate.toString(),
            interestType: loan.interestType,
            emiAmount: loan.emiAmount.toString(),
            tenureMonths: loan.tenureMonths.toString(),
            monthsRemaining: loan.monthsRemaining.toString(),
            emiDueDate: loan.emiDueDate.toString(),
            nextDueDate: format(new Date(loan.nextDueDate), "yyyy-MM-dd"),
            currency: loan.currency,
            paymentMethod: loan.paymentMethod ?? "",
            autoDebit: loan.autoDebit,
            prepaymentAllowed: loan.prepaymentAllowed,
            notes: loan.notes ?? "",
            remindBeforeDays: loan.remindBeforeDays.toString(),
        });
        setDialogOpen(true);
    }

    function handleSubmit() {
        const payload = {
            name: formData.name,
            type: formData.type as "PERSONAL_LOAN",
            lender: formData.lender,
            principalAmount: parseFloat(formData.principalAmount),
            outstandingBalance: parseFloat(formData.outstandingBalance),
            interestRate: parseFloat(formData.interestRate),
            interestType: formData.interestType as "REDUCING_BALANCE",
            emiAmount: parseFloat(formData.emiAmount),
            tenureMonths: parseInt(formData.tenureMonths),
            monthsRemaining: parseInt(formData.monthsRemaining),
            emiDueDate: parseInt(formData.emiDueDate),
            nextDueDate: formData.nextDueDate,
            currency: formData.currency as "INR",
            paymentMethod: formData.paymentMethod
                ? (formData.paymentMethod as "BANK_TRANSFER")
                : null,
            autoDebit: formData.autoDebit,
            prepaymentAllowed: formData.prepaymentAllowed,
            notes: formData.notes || null,
            remindBeforeDays: parseInt(formData.remindBeforeDays) || 3,
        };

        startTransition(async () => {
            try {
                if (editingId) {
                    await updateLoan(editingId, payload);
                    toast.success("Loan updated");
                } else {
                    await createLoan(payload);
                    toast.success("Loan added");
                }
                setDialogOpen(false);
                router.refresh();
            } catch {
                toast.error("Failed to save loan");
            }
        });
    }

    function handleDelete() {
        if (!deletingId) return;
        startTransition(async () => {
            try {
                await deleteLoan(deletingId);
                toast.success("Loan removed");
                setDeleteDialogOpen(false);
                setDeletingId(null);
                router.refresh();
            } catch {
                toast.error("Failed to delete loan");
            }
        });
    }

    return (
        <div className="space-y-6">
            {/* Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="rounded-xl border bg-card p-4 shadow-sm">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">
                        Active Loans
                    </p>
                    <p className="text-2xl font-bold mt-1">{loans.length}</p>
                </div>
                <div className="rounded-xl border bg-card p-4 shadow-sm">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">
                        Total Outstanding
                    </p>
                    <p className="text-2xl font-bold mt-1">
                        {formatCurrency(totalOutstanding)}
                    </p>
                </div>
                <div className="rounded-xl border bg-card p-4 shadow-sm">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">
                        Monthly EMI
                    </p>
                    <p className="text-2xl font-bold mt-1">
                        {formatCurrency(totalEmi)}
                    </p>
                </div>
                <div className="rounded-xl border bg-card p-4 shadow-sm">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">
                        Overall Repaid
                    </p>
                    <p className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">
                        {overallPaidPct}%
                    </p>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-muted">
                        <div
                            className="h-1.5 rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${overallPaidPct}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end">
                <Button onClick={openAdd} size="sm" className="gap-1.5">
                    <Plus className="h-4 w-4" />
                    Add Loan
                </Button>
            </div>

            {/* Loans Grid */}
            {loans.length === 0 ? (
                <div className="rounded-xl border bg-card p-12 text-center">
                    <Landmark className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
                    <p className="text-muted-foreground text-sm">
                        No loans yet. Add your first one to start tracking!
                    </p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {loans.map((loan) => {
                        const paidMonths = loan.tenureMonths - loan.monthsRemaining;
                        const paidPct = Math.round(
                            (paidMonths / loan.tenureMonths) * 100
                        );
                        const principalPaid =
                            toNumber(loan.principalAmount) -
                            toNumber(loan.outstandingBalance);

                        return (
                            <div
                                key={loan.id}
                                className="group rounded-xl border bg-card p-5 shadow-sm hover:shadow-md transition-all"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 className="font-semibold">{loan.name}</h3>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            {LOAN_TYPE_LABELS[loan.type] ?? loan.type} · {loan.lender}
                                        </p>
                                    </div>
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-500/10">
                                        <Landmark className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                    </div>
                                </div>

                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">EMI</span>
                                        <span className="font-semibold">
                                            {formatCurrency(loan.emiAmount.toString(), loan.currency)}/mo
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Outstanding</span>
                                        <span>
                                            {formatCurrency(loan.outstandingBalance.toString(), loan.currency)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Principal</span>
                                        <span>
                                            {formatCurrency(loan.principalAmount.toString(), loan.currency)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Interest Rate</span>
                                        <span>
                                            {loan.interestRate.toString()}% p.a. ({INTEREST_TYPE_LABELS[loan.interestType]})
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Next Due</span>
                                        <span>{format(new Date(loan.nextDueDate), "dd MMM yyyy")}</span>
                                    </div>
                                </div>

                                {/* Progress */}
                                <div className="mt-4">
                                    <div className="flex justify-between text-xs mb-1.5">
                                        <span className="text-muted-foreground">
                                            {paidMonths} of {loan.tenureMonths} months ({loan.monthsRemaining} remaining)
                                        </span>
                                        <span className="font-medium text-emerald-600 dark:text-emerald-400">
                                            {paidPct}%
                                        </span>
                                    </div>
                                    <div className="h-2.5 w-full rounded-full bg-muted">
                                        <div
                                            className="h-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all"
                                            style={{ width: `${paidPct}%` }}
                                        />
                                    </div>
                                    <p className="text-[10px] text-muted-foreground mt-1">
                                        {formatCurrency(principalPaid, loan.currency)} repaid of{" "}
                                        {formatCurrency(loan.principalAmount.toString(), loan.currency)}
                                    </p>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="flex-1 h-8 text-xs"
                                        onClick={() => openEdit(loan)}
                                    >
                                        <Pencil className="h-3 w-3 mr-1" />
                                        Edit
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                                        onClick={() => {
                                            setDeletingId(loan.id);
                                            setDeleteDialogOpen(true);
                                        }}
                                    >
                                        <Trash2 className="h-3 w-3" />
                                    </Button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add / Edit Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {editingId ? "Edit Loan" : "Add Loan"}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="grid gap-4 py-2">
                        <div className="grid gap-2">
                            <Label>Loan Name *</Label>
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g., Home Loan - SBI"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                                <Label>Loan Type *</Label>
                                <Select
                                    value={formData.type}
                                    onValueChange={(v) => setFormData({ ...formData, type: v })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(LOAN_TYPE_LABELS).map(([k, v]) => (
                                            <SelectItem key={k} value={k}>
                                                {v}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label>Lender *</Label>
                                <Select
                                    value={formData.lender}
                                    onValueChange={(v) => setFormData({ ...formData, lender: v })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select lender" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {INDIAN_LOAN_LENDERS.map((lender) => (
                                            <SelectItem key={lender} value={lender}>
                                                {lender}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                                <Label>Principal Amount *</Label>
                                <Input
                                    type="number"
                                    value={formData.principalAmount}
                                    onChange={(e) => setFormData({ ...formData, principalAmount: e.target.value })}
                                    placeholder="3500000"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Outstanding Balance *</Label>
                                <Input
                                    type="number"
                                    value={formData.outstandingBalance}
                                    onChange={(e) => setFormData({ ...formData, outstandingBalance: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <div className="grid gap-2">
                                <Label>Interest Rate % *</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={formData.interestRate}
                                    onChange={(e) => setFormData({ ...formData, interestRate: e.target.value })}
                                    placeholder="8.5"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Interest Type *</Label>
                                <Select
                                    value={formData.interestType}
                                    onValueChange={(v) => setFormData({ ...formData, interestType: v })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(INTEREST_TYPE_LABELS).map(([k, v]) => (
                                            <SelectItem key={k} value={k}>
                                                {v}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label>EMI Amount *</Label>
                                <Input
                                    type="number"
                                    value={formData.emiAmount}
                                    onChange={(e) => setFormData({ ...formData, emiAmount: e.target.value })}
                                    placeholder="35000"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <div className="grid gap-2">
                                <Label>Tenure (months) *</Label>
                                <Input
                                    type="number"
                                    value={formData.tenureMonths}
                                    onChange={(e) => setFormData({ ...formData, tenureMonths: e.target.value })}
                                    placeholder="240"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Remaining *</Label>
                                <Input
                                    type="number"
                                    value={formData.monthsRemaining}
                                    onChange={(e) => setFormData({ ...formData, monthsRemaining: e.target.value })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>EMI Due Day *</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    max={31}
                                    value={formData.emiDueDate}
                                    onChange={(e) => setFormData({ ...formData, emiDueDate: e.target.value })}
                                    placeholder="5"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                                <Label>Next Due Date *</Label>
                                <Input
                                    type="date"
                                    value={formData.nextDueDate}
                                    onChange={(e) => setFormData({ ...formData, nextDueDate: e.target.value })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Payment Method</Label>
                                <Select
                                    value={formData.paymentMethod}
                                    onValueChange={(v) => setFormData({ ...formData, paymentMethod: v })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select method" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(PAYMENT_METHOD_LABELS).map(([k, v]) => (
                                            <SelectItem key={k} value={k}>
                                                {v}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label>Notes</Label>
                            <Input
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Optional notes..."
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button onClick={handleSubmit} disabled={isPending}>
                            {isPending ? "Saving..." : editingId ? "Update" : "Create"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Remove Loan?</DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-muted-foreground">
                        This will permanently remove this loan and its tracking data.
                    </p>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={isPending}
                        >
                            {isPending ? "Removing..." : "Remove"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
