import { z } from "zod"

export const createSubscriptionSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  category: z.enum([
    "STREAMING", "SOFTWARE", "CLOUD", "TELECOM", "INSURANCE",
    "FITNESS", "NEWS", "FINANCE", "GAMING", "EDUCATION", "OTHER",
  ]),
  amount: z.number().positive("Amount must be positive"),
  currency: z.enum(["INR", "USD", "EUR", "GBP", "AED"]).default("INR"),
  billingCycle: z.enum(["WEEKLY", "MONTHLY", "QUARTERLY", "HALF_YEARLY", "YEARLY", "CUSTOM"]),
  customCycleDays: z.number().int().positive().nullable().optional(),
  nextDueDate: z.string().min(1, "Due date is required"),
  autoRenew: z.boolean().default(true),
  paymentMethod: z.enum([
    "CREDIT_CARD", "DEBIT_CARD", "UPI", "BANK_TRANSFER",
    "WALLET", "AUTO_DEBIT", "CASH", "OTHER",
  ]).nullable().optional(),
  status: z.enum(["ACTIVE", "PAUSED", "CANCELLED", "TRIAL"]).default("ACTIVE"),
  trialEndDate: z.string().nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
  logoUrl: z.string().url().nullable().optional(),
  remindBeforeDays: z.number().int().min(0).max(30).default(3),
})

export const updateSubscriptionSchema = createSubscriptionSchema.partial()

export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>
export type UpdateSubscriptionInput = z.infer<typeof updateSubscriptionSchema>
