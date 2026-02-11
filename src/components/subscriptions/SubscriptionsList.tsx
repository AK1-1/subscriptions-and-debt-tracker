"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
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
import { formatCurrency } from "@/lib/utils";
import {
    SUBSCRIPTION_CATEGORY_LABELS,
    BILLING_CYCLE_LABELS,
    PAYMENT_METHOD_LABELS,
} from "@/lib/constants";
import { createSubscription, updateSubscription, deleteSubscription } from "@/actions/subscription-actions";
import { format } from "date-fns";
import { toast } from "sonner";
import {
    Plus,
    Pencil,
    Trash2,
    Filter,
    Search,
} from "lucide-react";

type Subscription = {
    id: string;
    name: string;
    category: string;
    amount: { toString: () => string };
    currency: string;
    billingCycle: string;
    customCycleDays: number | null;
    nextDueDate: Date;
    autoRenew: boolean;
    paymentMethod: string | null;
    status: string;
    trialEndDate: Date | null;
    notes: string | null;
    logoUrl: string | null;
    remindBeforeDays: number;
};

const statusColors: Record<string, string> = {
    ACTIVE: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    PAUSED: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    CANCELLED: "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400",
    TRIAL: "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
};

const statusLabels: Record<string, string> = {
    ACTIVE: "Active",
    PAUSED: "Paused",
    CANCELLED: "Cancelled",
    TRIAL: "Trial",
};

const defaultFormData = {
    name: "",
    category: "SOFTWARE" as string,
    amount: "",
    currency: "INR",
    billingCycle: "MONTHLY",
    customCycleDays: "",
    nextDueDate: "",
    autoRenew: true,
    paymentMethod: "" as string,
    status: "ACTIVE",
    trialEndDate: "",
    notes: "",
    remindBeforeDays: "3",
};

export function SubscriptionsList({
    subscriptions,
}: {
    subscriptions: Subscription[];
}) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [searchQuery, setSearchQuery] = useState("");
    const [filterCategory, setFilterCategory] = useState("ALL");
    const [filterStatus, setFilterStatus] = useState("ALL");
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [formData, setFormData] = useState(defaultFormData);

    const filtered = subscriptions.filter((s) => {
        const matchesSearch = s.name
            .toLowerCase()
            .includes(searchQuery.toLowerCase());
        const matchesCategory =
            filterCategory === "ALL" || s.category === filterCategory;
        const matchesStatus =
            filterStatus === "ALL" || s.status === filterStatus;
        return matchesSearch && matchesCategory && matchesStatus;
    });

    const monthlyTotal = filtered.reduce((acc, s) => {
        const amt = parseFloat(s.amount.toString());
        switch (s.billingCycle) {
            case "WEEKLY": return acc + amt * 4.33;
            case "MONTHLY": return acc + amt;
            case "QUARTERLY": return acc + amt / 3;
            case "HALF_YEARLY": return acc + amt / 6;
            case "YEARLY": return acc + amt / 12;
            default: return acc + amt;
        }
    }, 0);

    const yearlyTotal = monthlyTotal * 12;

    function openAdd() {
        setEditingId(null);
        setFormData(defaultFormData);
        setDialogOpen(true);
    }

    function openEdit(sub: Subscription) {
        setEditingId(sub.id);
        setFormData({
            name: sub.name,
            category: sub.category,
            amount: sub.amount.toString(),
            currency: sub.currency,
            billingCycle: sub.billingCycle,
            customCycleDays: sub.customCycleDays?.toString() ?? "",
            nextDueDate: format(new Date(sub.nextDueDate), "yyyy-MM-dd"),
            autoRenew: sub.autoRenew,
            paymentMethod: sub.paymentMethod ?? "",
            status: sub.status,
            trialEndDate: sub.trialEndDate
                ? format(new Date(sub.trialEndDate), "yyyy-MM-dd")
                : "",
            notes: sub.notes ?? "",
            remindBeforeDays: sub.remindBeforeDays.toString(),
        });
        setDialogOpen(true);
    }

    function handleSubmit() {
        const payload = {
            name: formData.name,
            category: formData.category as "SOFTWARE",
            amount: parseFloat(formData.amount),
            currency: formData.currency as "INR",
            billingCycle: formData.billingCycle as "MONTHLY",
            customCycleDays: formData.customCycleDays
                ? parseInt(formData.customCycleDays)
                : null,
            nextDueDate: formData.nextDueDate,
            autoRenew: formData.autoRenew,
            paymentMethod: formData.paymentMethod
                ? (formData.paymentMethod as "CREDIT_CARD")
                : null,
            status: formData.status as "ACTIVE",
            trialEndDate: formData.trialEndDate || null,
            notes: formData.notes || null,
            remindBeforeDays: parseInt(formData.remindBeforeDays) || 3,
        };

        startTransition(async () => {
            try {
                if (editingId) {
                    await updateSubscription(editingId, payload);
                    toast.success("Subscription updated");
                } else {
                    await createSubscription(payload);
                    toast.success("Subscription created");
                }
                setDialogOpen(false);
                router.refresh();
            } catch {
                toast.error("Failed to save subscription");
            }
        });
    }

    function handleDelete() {
        if (!deletingId) return;
        startTransition(async () => {
            try {
                await deleteSubscription(deletingId);
                toast.success("Subscription deleted");
                setDeleteDialogOpen(false);
                setDeletingId(null);
                router.refresh();
            } catch {
                toast.error("Failed to delete subscription");
            }
        });
    }

    return (
        <div className="space-y-6">
            {/* Summary Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border bg-card p-4 shadow-sm">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">
                        Total Active
                    </p>
                    <p className="text-2xl font-bold mt-1">
                        {subscriptions.filter((s) => s.status === "ACTIVE" || s.status === "TRIAL").length}
                    </p>
                </div>
                <div className="rounded-xl border bg-card p-4 shadow-sm">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">
                        Monthly Cost
                    </p>
                    <p className="text-2xl font-bold mt-1">
                        {formatCurrency(monthlyTotal)}
                    </p>
                </div>
                <div className="rounded-xl border bg-card p-4 shadow-sm">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">
                        Yearly Cost
                    </p>
                    <p className="text-2xl font-bold mt-1">
                        {formatCurrency(yearlyTotal)}
                    </p>
                </div>
            </div>

            {/* Filters & Actions */}
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <div className="flex flex-wrap gap-2 items-center">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                        <Input
                            placeholder="Search..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-8 h-9 w-48"
                        />
                    </div>
                    <Select value={filterCategory} onValueChange={setFilterCategory}>
                        <SelectTrigger className="h-9 w-36">
                            <Filter className="h-3.5 w-3.5 mr-1.5" />
                            <SelectValue placeholder="Category" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Categories</SelectItem>
                            {Object.entries(SUBSCRIPTION_CATEGORY_LABELS).map(([k, v]) => (
                                <SelectItem key={k} value={k}>
                                    {v}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                        <SelectTrigger className="h-9 w-32">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Status</SelectItem>
                            {Object.entries(statusLabels).map(([k, v]) => (
                                <SelectItem key={k} value={k}>
                                    {v}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <Button onClick={openAdd} size="sm" className="gap-1.5">
                    <Plus className="h-4 w-4" />
                    Add Subscription
                </Button>
            </div>

            {/* List */}
            {filtered.length === 0 ? (
                <div className="rounded-xl border bg-card p-12 text-center">
                    <p className="text-muted-foreground text-sm">
                        {subscriptions.length === 0
                            ? "No subscriptions yet. Add your first one!"
                            : "No subscriptions match your filters."}
                    </p>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((sub) => {
                        const isTrialEnding =
                            sub.status === "TRIAL" && sub.trialEndDate;
                        return (
                            <div
                                key={sub.id}
                                className="group rounded-xl border bg-card p-4 shadow-sm hover:shadow-md transition-all"
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <h3 className="font-semibold text-sm">{sub.name}</h3>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            {SUBSCRIPTION_CATEGORY_LABELS[sub.category] ?? sub.category}
                                        </p>
                                    </div>
                                    <Badge className={statusColors[sub.status] ?? ""} variant="secondary">
                                        {statusLabels[sub.status] ?? sub.status}
                                    </Badge>
                                </div>

                                <div className="space-y-1.5 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Amount</span>
                                        <span className="font-semibold">
                                            {formatCurrency(sub.amount.toString(), sub.currency)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Cycle</span>
                                        <span>{BILLING_CYCLE_LABELS[sub.billingCycle]}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Next Due</span>
                                        <span>{format(new Date(sub.nextDueDate), "dd MMM yyyy")}</span>
                                    </div>
                                    {sub.paymentMethod && (
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Payment</span>
                                            <span>{PAYMENT_METHOD_LABELS[sub.paymentMethod] ?? sub.paymentMethod}</span>
                                        </div>
                                    )}
                                    {isTrialEnding && (
                                        <div className="mt-2 rounded-md bg-blue-50 dark:bg-blue-500/10 p-2 text-xs text-blue-700 dark:text-blue-400">
                                            Trial ends {format(new Date(sub.trialEndDate!), "dd MMM yyyy")}
                                        </div>
                                    )}
                                </div>

                                <div className="flex gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="flex-1 h-8 text-xs"
                                        onClick={() => openEdit(sub)}
                                    >
                                        <Pencil className="h-3 w-3 mr-1" />
                                        Edit
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                                        onClick={() => {
                                            setDeletingId(sub.id);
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
                            {editingId ? "Edit Subscription" : "Add Subscription"}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="grid gap-4 py-2">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Name *</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData({ ...formData, name: e.target.value })
                                }
                                placeholder="e.g., Netflix, ChatGPT Plus"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                                <Label>Category *</Label>
                                <Select
                                    value={formData.category}
                                    onValueChange={(v) =>
                                        setFormData({ ...formData, category: v })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(SUBSCRIPTION_CATEGORY_LABELS).map(
                                            ([k, v]) => (
                                                <SelectItem key={k} value={k}>
                                                    {v}
                                                </SelectItem>
                                            )
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label>Status</Label>
                                <Select
                                    value={formData.status}
                                    onValueChange={(v) =>
                                        setFormData({ ...formData, status: v })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(statusLabels).map(([k, v]) => (
                                            <SelectItem key={k} value={k}>
                                                {v}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                                <Label htmlFor="amount">Amount *</Label>
                                <Input
                                    id="amount"
                                    type="number"
                                    step="0.01"
                                    value={formData.amount}
                                    onChange={(e) =>
                                        setFormData({ ...formData, amount: e.target.value })
                                    }
                                    placeholder="0.00"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>Currency</Label>
                                <Select
                                    value={formData.currency}
                                    onValueChange={(v) =>
                                        setFormData({ ...formData, currency: v })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="INR">₹ INR</SelectItem>
                                        <SelectItem value="USD">$ USD</SelectItem>
                                        <SelectItem value="EUR">€ EUR</SelectItem>
                                        <SelectItem value="GBP">£ GBP</SelectItem>
                                        <SelectItem value="AED">AED</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="grid gap-2">
                                <Label>Billing Cycle *</Label>
                                <Select
                                    value={formData.billingCycle}
                                    onValueChange={(v) =>
                                        setFormData({ ...formData, billingCycle: v })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(BILLING_CYCLE_LABELS).map(([k, v]) => (
                                            <SelectItem key={k} value={k}>
                                                {v}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="nextDueDate">Next Due Date *</Label>
                                <Input
                                    id="nextDueDate"
                                    type="date"
                                    value={formData.nextDueDate}
                                    onChange={(e) =>
                                        setFormData({ ...formData, nextDueDate: e.target.value })
                                    }
                                />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label>Payment Method</Label>
                            <Select
                                value={formData.paymentMethod}
                                onValueChange={(v) =>
                                    setFormData({ ...formData, paymentMethod: v })
                                }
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

                        {formData.status === "TRIAL" && (
                            <div className="grid gap-2">
                                <Label htmlFor="trialEndDate">Trial End Date</Label>
                                <Input
                                    id="trialEndDate"
                                    type="date"
                                    value={formData.trialEndDate}
                                    onChange={(e) =>
                                        setFormData({ ...formData, trialEndDate: e.target.value })
                                    }
                                />
                            </div>
                        )}

                        <div className="grid gap-2">
                            <Label htmlFor="notes">Notes</Label>
                            <Input
                                id="notes"
                                value={formData.notes}
                                onChange={(e) =>
                                    setFormData({ ...formData, notes: e.target.value })
                                }
                                placeholder="Optional notes..."
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button onClick={handleSubmit} disabled={isPending}>
                            {isPending
                                ? "Saving..."
                                : editingId
                                    ? "Update"
                                    : "Create"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Delete Subscription?</DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-muted-foreground">
                        This action cannot be undone. The subscription and its data will be
                        permanently removed.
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
                            {isPending ? "Deleting..." : "Delete"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
