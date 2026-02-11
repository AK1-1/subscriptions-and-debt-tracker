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
import { INDIAN_CREDIT_CARD_ISSUERS, PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { createCreditCard, updateCreditCard, deleteCreditCard } from "@/actions/credit-card-actions";
import { format } from "date-fns";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, CreditCard as CreditCardIcon } from "lucide-react";

type CreditCardData = {
    id: string;
    cardName: string;
    issuer: string;
    cardLastFour: string;
    creditLimit: { toString: () => string };
    currentOutstanding: { toString: () => string };
    minimumDue: { toString: () => string };
    statementDate: number;
    dueDate: number;
    nextDueDate: Date;
    billingCycleStart: Date | null;
    billingCycleEnd: Date | null;
    interestRateApr: { toString: () => string };
    currency: string;
    rewardPointsBalance: number;
    annualFee: { toString: () => string };
    annualFeeDueDate: Date | null;
    notes: string | null;
    remindBeforeDays: number;
};

const defaultFormData = {
    cardName: "",
    issuer: "",
    cardLastFour: "",
    creditLimit: "",
    currentOutstanding: "0",
    minimumDue: "0",
    statementDate: "",
    dueDate: "",
    nextDueDate: "",
    billingCycleStart: "",
    billingCycleEnd: "",
    interestRateApr: "",
    currency: "INR",
    rewardPointsBalance: "0",
    annualFee: "0",
    annualFeeDueDate: "",
    notes: "",
    remindBeforeDays: "5",
};

export function CreditCardsList({ cards }: { cards: CreditCardData[] }) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [formData, setFormData] = useState(defaultFormData);

    const totalOutstanding = cards.reduce(
        (acc, c) => acc + toNumber(c.currentOutstanding),
        0
    );
    const totalLimit = cards.reduce(
        (acc, c) => acc + toNumber(c.creditLimit),
        0
    );
    const overallUtilization = totalLimit > 0 ? Math.round((totalOutstanding / totalLimit) * 100) : 0;

    function utilizationColor(pct: number) {
        if (pct < 30) return "bg-emerald-500";
        if (pct < 70) return "bg-amber-500";
        return "bg-red-500";
    }

    function utilizationTextColor(pct: number) {
        if (pct < 30) return "text-emerald-600 dark:text-emerald-400";
        if (pct < 70) return "text-amber-600 dark:text-amber-400";
        return "text-red-600 dark:text-red-400";
    }

    function openAdd() {
        setEditingId(null);
        setFormData(defaultFormData);
        setDialogOpen(true);
    }

    function openEdit(card: CreditCardData) {
        setEditingId(card.id);
        setFormData({
            cardName: card.cardName,
            issuer: card.issuer,
            cardLastFour: card.cardLastFour,
            creditLimit: card.creditLimit.toString(),
            currentOutstanding: card.currentOutstanding.toString(),
            minimumDue: card.minimumDue.toString(),
            statementDate: card.statementDate.toString(),
            dueDate: card.dueDate.toString(),
            nextDueDate: format(new Date(card.nextDueDate), "yyyy-MM-dd"),
            billingCycleStart: card.billingCycleStart
                ? format(new Date(card.billingCycleStart), "yyyy-MM-dd")
                : "",
            billingCycleEnd: card.billingCycleEnd
                ? format(new Date(card.billingCycleEnd), "yyyy-MM-dd")
                : "",
            interestRateApr: card.interestRateApr.toString(),
            currency: card.currency,
            rewardPointsBalance: card.rewardPointsBalance.toString(),
            annualFee: card.annualFee.toString(),
            annualFeeDueDate: card.annualFeeDueDate
                ? format(new Date(card.annualFeeDueDate), "yyyy-MM-dd")
                : "",
            notes: card.notes ?? "",
            remindBeforeDays: card.remindBeforeDays.toString(),
        });
        setDialogOpen(true);
    }

    function handleSubmit() {
        const payload = {
            cardName: formData.cardName,
            issuer: formData.issuer,
            cardLastFour: formData.cardLastFour,
            creditLimit: parseFloat(formData.creditLimit),
            currentOutstanding: parseFloat(formData.currentOutstanding) || 0,
            minimumDue: parseFloat(formData.minimumDue) || 0,
            statementDate: parseInt(formData.statementDate),
            dueDate: parseInt(formData.dueDate),
            nextDueDate: formData.nextDueDate,
            billingCycleStart: formData.billingCycleStart || null,
            billingCycleEnd: formData.billingCycleEnd || null,
            interestRateApr: parseFloat(formData.interestRateApr),
            currency: formData.currency as "INR",
            rewardPointsBalance: parseInt(formData.rewardPointsBalance) || 0,
            annualFee: parseFloat(formData.annualFee) || 0,
            annualFeeDueDate: formData.annualFeeDueDate || null,
            notes: formData.notes || null,
            remindBeforeDays: parseInt(formData.remindBeforeDays) || 5,
        };

        startTransition(async () => {
            try {
                if (editingId) {
                    await updateCreditCard(editingId, payload);
                    toast.success("Credit card updated");
                } else {
                    await createCreditCard(payload);
                    toast.success("Credit card added");
                }
                setDialogOpen(false);
                router.refresh();
            } catch {
                toast.error("Failed to save credit card");
            }
        });
    }

    function handleDelete() {
        if (!deletingId) return;
        startTransition(async () => {
            try {
                await deleteCreditCard(deletingId);
                toast.success("Credit card removed");
                setDeleteDialogOpen(false);
                setDeletingId(null);
                router.refresh();
            } catch {
                toast.error("Failed to delete credit card");
            }
        });
    }

    return (
        <div className="space-y-6">
            {/* Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                        Total Credit Limit
                    </p>
                    <p className="text-2xl font-bold mt-1">
                        {formatCurrency(totalLimit)}
                    </p>
                </div>
                <div className="rounded-xl border bg-card p-4 shadow-sm">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">
                        Overall Utilization
                    </p>
                    <p className={`text-2xl font-bold mt-1 ${utilizationTextColor(overallUtilization)}`}>
                        {overallUtilization}%
                    </p>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-muted">
                        <div
                            className={`h-1.5 rounded-full transition-all ${utilizationColor(overallUtilization)}`}
                            style={{ width: `${Math.min(overallUtilization, 100)}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end">
                <Button onClick={openAdd} size="sm" className="gap-1.5">
                    <Plus className="h-4 w-4" />
                    Add Credit Card
                </Button>
            </div>

            {/* Cards Grid */}
            {cards.length === 0 ? (
                <div className="rounded-xl border bg-card p-12 text-center">
                    <CreditCardIcon className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
                    <p className="text-muted-foreground text-sm">
                        No credit cards yet. Add your first one!
                    </p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {cards.map((card) => {
                        const utilization = Math.round(
                            (toNumber(card.currentOutstanding) / toNumber(card.creditLimit)) * 100
                        );
                        return (
                            <div
                                key={card.id}
                                className="group rounded-xl border bg-card overflow-hidden shadow-sm hover:shadow-md transition-all"
                            >
                                {/* Card Header with gradient */}
                                <div className="bg-gradient-to-r from-slate-800 to-slate-700 dark:from-slate-700 dark:to-slate-600 p-4 text-white">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="font-semibold">{card.cardName}</p>
                                            <p className="text-xs text-slate-300 mt-0.5">{card.issuer}</p>
                                        </div>
                                        <CreditCardIcon className="h-6 w-6 text-slate-400" />
                                    </div>
                                    <p className="font-mono text-lg mt-3 tracking-widest">
                                        •••• •••• •••• {card.cardLastFour}
                                    </p>
                                </div>

                                {/* Card Body */}
                                <div className="p-4 space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Outstanding</span>
                                        <span className="font-semibold">
                                            {formatCurrency(card.currentOutstanding.toString(), card.currency)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Credit Limit</span>
                                        <span>{formatCurrency(card.creditLimit.toString(), card.currency)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Minimum Due</span>
                                        <span>{formatCurrency(card.minimumDue.toString(), card.currency)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Due Date</span>
                                        <span>{format(new Date(card.nextDueDate), "dd MMM yyyy")}</span>
                                    </div>

                                    {/* Utilization bar */}
                                    <div>
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-muted-foreground">Utilization</span>
                                            <span className={`font-medium ${utilizationTextColor(utilization)}`}>
                                                {utilization}%
                                            </span>
                                        </div>
                                        <div className="h-2 w-full rounded-full bg-muted">
                                            <div
                                                className={`h-2 rounded-full transition-all ${utilizationColor(utilization)}`}
                                                style={{ width: `${Math.min(utilization, 100)}%` }}
                                            />
                                        </div>
                                    </div>

                                    {card.rewardPointsBalance > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Reward Points</span>
                                            <span className="text-amber-600 dark:text-amber-400 font-medium">
                                                {card.rewardPointsBalance.toLocaleString()}
                                            </span>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="flex gap-2 pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="flex-1 h-8 text-xs"
                                            onClick={() => openEdit(card)}
                                        >
                                            <Pencil className="h-3 w-3 mr-1" />
                                            Edit
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                                            onClick={() => {
                                                setDeletingId(card.id);
                                                setDeleteDialogOpen(true);
                                            }}
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </Button>
                                    </div>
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
                            {editingId ? "Edit Credit Card" : "Add Credit Card"}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="grid gap-4 py-2">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                                <Label>Card Name *</Label>
                                <Input
                                    value={formData.cardName}
                                    onChange={(e) => setFormData({ ...formData, cardName: e.target.value })}
                                    placeholder="e.g., HDFC Regalia"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Last 4 Digits *</Label>
                                <Input
                                    value={formData.cardLastFour}
                                    onChange={(e) => setFormData({ ...formData, cardLastFour: e.target.value.slice(0, 4) })}
                                    placeholder="1234"
                                    maxLength={4}
                                />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label>Issuer *</Label>
                            <Select
                                value={formData.issuer}
                                onValueChange={(v) => setFormData({ ...formData, issuer: v })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select issuer" />
                                </SelectTrigger>
                                <SelectContent>
                                    {INDIAN_CREDIT_CARD_ISSUERS.map((issuer) => (
                                        <SelectItem key={issuer} value={issuer}>
                                            {issuer}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                                <Label>Credit Limit *</Label>
                                <Input
                                    type="number"
                                    value={formData.creditLimit}
                                    onChange={(e) => setFormData({ ...formData, creditLimit: e.target.value })}
                                    placeholder="300000"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>APR % *</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={formData.interestRateApr}
                                    onChange={(e) => setFormData({ ...formData, interestRateApr: e.target.value })}
                                    placeholder="42.0"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                                <Label>Current Outstanding</Label>
                                <Input
                                    type="number"
                                    value={formData.currentOutstanding}
                                    onChange={(e) => setFormData({ ...formData, currentOutstanding: e.target.value })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Minimum Due</Label>
                                <Input
                                    type="number"
                                    value={formData.minimumDue}
                                    onChange={(e) => setFormData({ ...formData, minimumDue: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <div className="grid gap-2">
                                <Label>Statement Day *</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    max={31}
                                    value={formData.statementDate}
                                    onChange={(e) => setFormData({ ...formData, statementDate: e.target.value })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Due Day *</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    max={31}
                                    value={formData.dueDate}
                                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Next Due *</Label>
                                <Input
                                    type="date"
                                    value={formData.nextDueDate}
                                    onChange={(e) => setFormData({ ...formData, nextDueDate: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                                <Label>Annual Fee</Label>
                                <Input
                                    type="number"
                                    value={formData.annualFee}
                                    onChange={(e) => setFormData({ ...formData, annualFee: e.target.value })}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Reward Points</Label>
                                <Input
                                    type="number"
                                    value={formData.rewardPointsBalance}
                                    onChange={(e) => setFormData({ ...formData, rewardPointsBalance: e.target.value })}
                                />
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
                        <DialogTitle>Remove Credit Card?</DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-muted-foreground">
                        This will permanently remove this credit card and its tracking data.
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
