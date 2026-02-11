import { z } from "zod"

export const createPaymentSchema = z.object({
  referenceType: z.enum(["SUBSCRIPTION", "LOAN", "CREDIT_CARD"]),
  referenceId: z.string().min(1, "Reference ID is required"),
  amountPaid: z.number().positive("Amount must be positive"),
  currency: z.enum(["INR", "USD", "EUR", "GBP", "AED"]).default("INR"),
  paidDate: z.string().min(1, "Payment date is required"),
  paymentMethod: z.enum([
    "CREDIT_CARD", "DEBIT_CARD", "UPI", "BANK_TRANSFER",
    "WALLET", "AUTO_DEBIT", "CASH", "OTHER",
  ]).nullable().optional(),
  status: z.enum(["PAID", "MISSED", "PARTIAL", "UPCOMING"]).default("PAID"),
  lateFee: z.number().min(0).default(0),
  notes: z.string().max(500).nullable().optional(),
})

export const updatePaymentSchema = createPaymentSchema.partial()

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>
export type UpdatePaymentInput = z.infer<typeof updatePaymentSchema>
