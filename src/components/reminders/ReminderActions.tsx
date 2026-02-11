"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Mail, Loader2 } from "lucide-react";

export function ReminderActions() {
    const [isPending, startTransition] = useTransition();

    function triggerEmail() {
        startTransition(async () => {
            try {
                const res = await fetch("/api/cron/daily");
                const data = await res.json();

                if (!res.ok) {
                    toast.error(data.error || "Failed to send email");
                    return;
                }

                if (data.itemCount === 0) {
                    toast.info("No payments due in the next 7 days. No email sent.");
                } else {
                    toast.success(
                        `Email sent! ${data.itemCount} payment${data.itemCount > 1 ? "s" : ""} included.`
                    );
                    if (data.previewUrl) {
                        toast.info("Preview: " + data.previewUrl, {
                            duration: 10000,
                        });
                    }
                }
            } catch {
                toast.error("Failed to trigger email");
            }
        });
    }

    return (
        <Button
            onClick={triggerEmail}
            disabled={isPending}
            size="sm"
            className="gap-1.5"
            variant="outline"
        >
            {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
                <Mail className="h-4 w-4" />
            )}
            Send Email Summary
        </Button>
    );
}
