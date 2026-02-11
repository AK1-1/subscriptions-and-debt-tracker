"use client";

import { useState, useTransition, useRef } from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
    Sun,
    Moon,
    Monitor,
    Download,
    Upload,
    Trash2,
    Loader2,
    Settings2,
    Shield,
    Database,
    Palette,
} from "lucide-react";
import { exportAllData, deleteAllData, importData } from "@/actions/data-actions";

export default function SettingsPage() {
    const { theme, setTheme } = useTheme();
    const [notificationEmail, setNotificationEmail] = useState(
        process.env.NEXT_PUBLIC_NOTIFICATION_EMAIL || ""
    );
    const [isPending, startTransition] = useTransition();
    const [deleteConfirm, setDeleteConfirm] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    function handleExport() {
        startTransition(async () => {
            try {
                const data = await exportAllData();
                const blob = new Blob([JSON.stringify(data, null, 2)], {
                    type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `fintracker-backup-${new Date().toISOString().split("T")[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
                toast.success("Data exported successfully!");
            } catch {
                toast.error("Failed to export data");
            }
        });
    }

    function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result as string;
            startTransition(async () => {
                try {
                    await importData(content);
                    toast.success("Data imported successfully! Refresh to see changes.");
                } catch (err) {
                    toast.error(
                        `Import failed: ${err instanceof Error ? err.message : "Invalid file"}`
                    );
                }
            });
        };
        reader.readAsText(file);
        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    function handleDeleteAll() {
        if (!deleteConfirm) {
            setDeleteConfirm(true);
            setTimeout(() => setDeleteConfirm(false), 5000);
            return;
        }

        startTransition(async () => {
            try {
                await deleteAllData();
                setDeleteConfirm(false);
                toast.success("All data deleted successfully.");
            } catch {
                toast.error("Failed to delete data");
            }
        });
    }

    const themeOptions = [
        { value: "light", label: "Light", icon: Sun },
        { value: "dark", label: "Dark", icon: Moon },
        { value: "system", label: "System", icon: Monitor },
    ] as const;

    return (
        <div className="p-4 md:p-6 lg:p-8 max-w-3xl mx-auto">
            <div className="mb-6">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                    Settings
                </h1>
                <p className="text-muted-foreground text-sm mt-1">
                    Manage your preferences and data
                </p>
            </div>

            <div className="space-y-6">
                {/* Appearance */}
                <div className="rounded-xl border bg-card p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <Palette className="h-4 w-4 text-muted-foreground" />
                        <h2 className="font-semibold">Appearance</h2>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        {themeOptions.map(({ value, label, icon: Icon }) => (
                            <button
                                key={value}
                                onClick={() => setTheme(value)}
                                className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${theme === value
                                        ? "border-primary bg-primary/5"
                                        : "border-transparent bg-muted/50 hover:bg-muted"
                                    }`}
                            >
                                <Icon
                                    className={`h-5 w-5 ${theme === value
                                            ? "text-primary"
                                            : "text-muted-foreground"
                                        }`}
                                />
                                <span
                                    className={`text-sm font-medium ${theme === value ? "text-primary" : ""
                                        }`}
                                >
                                    {label}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Notification Preferences */}
                <div className="rounded-xl border bg-card p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <Settings2 className="h-4 w-4 text-muted-foreground" />
                        <h2 className="font-semibold">Notification Preferences</h2>
                    </div>

                    <div className="grid gap-3">
                        <div className="grid gap-2">
                            <Label htmlFor="email">Notification Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={notificationEmail}
                                onChange={(e) => setNotificationEmail(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">
                                Set <code className="bg-muted px-1 py-0.5 rounded text-[10px]">NOTIFICATION_EMAIL</code> in your <code className="bg-muted px-1 py-0.5 rounded text-[10px]">.env</code> file for the cron email target.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Data Management */}
                <div className="rounded-xl border bg-card p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <Database className="h-4 w-4 text-muted-foreground" />
                        <h2 className="font-semibold">Data Management</h2>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                        <Button
                            variant="outline"
                            onClick={handleExport}
                            disabled={isPending}
                            className="h-auto py-4 flex flex-col items-center gap-2"
                        >
                            {isPending ? (
                                <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                                <Download className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            )}
                            <div className="text-center">
                                <p className="font-medium text-sm">Export Data</p>
                                <p className="text-[10px] text-muted-foreground font-normal">
                                    Download as JSON backup
                                </p>
                            </div>
                        </Button>

                        <div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".json"
                                onChange={handleImport}
                                className="hidden"
                                id="import-input"
                            />
                            <Button
                                variant="outline"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isPending}
                                className="w-full h-auto py-4 flex flex-col items-center gap-2"
                            >
                                {isPending ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    <Upload className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                                )}
                                <div className="text-center">
                                    <p className="font-medium text-sm">Import Data</p>
                                    <p className="text-[10px] text-muted-foreground font-normal">
                                        Restore from JSON backup
                                    </p>
                                </div>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Danger Zone */}
                <div className="rounded-xl border border-red-200 dark:border-red-500/20 bg-red-50/50 dark:bg-red-500/5 p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <Shield className="h-4 w-4 text-red-600 dark:text-red-400" />
                        <h2 className="font-semibold text-red-700 dark:text-red-400">
                            Danger Zone
                        </h2>
                    </div>

                    <p className="text-sm text-muted-foreground mb-4">
                        This action will permanently delete all your subscriptions, loans, credit cards, payment history, and reminders. This cannot be undone.
                    </p>

                    <Button
                        variant="destructive"
                        onClick={handleDeleteAll}
                        disabled={isPending}
                        className="gap-2"
                    >
                        {isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Trash2 className="h-4 w-4" />
                        )}
                        {deleteConfirm
                            ? "Click again to confirm deletion"
                            : "Delete All Data"}
                    </Button>
                </div>

                {/* App Info */}
                <div className="text-center text-xs text-muted-foreground py-4 space-y-1">
                    <p>FinTracker v1.0 · Personal Finance Manager</p>
                    <p>Built with Next.js, Prisma, PostgreSQL, and shadcn/ui</p>
                </div>
            </div>
        </div>
    );
}
