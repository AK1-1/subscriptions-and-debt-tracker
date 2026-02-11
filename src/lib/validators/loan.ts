import { z } from "zod"

export const createLoanSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  type: z.enum([
    "HOME_LOAN", "CAR_LOAN", "PERSONAL_LOAN", "EDUCATION_LOAN",
    "GOLD_LOAN", "BUSINESS_LOAN", "OTHER",
  ]),
  lender: z.string().min(1, "Lender is required").max(100),
  principalAmount: z.number().positive("Principal amount must be positive"),
  outstandingBalance: z.number().min(0, "Outstanding balance cannot be negative"),
  interestRate: z.number().min(0).max(100),
  interestType: z.enum(["FIXED", "FLOATING", "REDUCING_BALANCE"]),
  emiAmount: z.number().positive("EMI amount must be positive"),
  tenureMonths: z.number().int().positive("Tenure must be positive"),
  monthsRemaining: z.number().int().min(0),
  emiDueDate: z.number().int().min(1).max(31),
  nextDueDate: z.string().min(1, "Due date is required"),
  currency: z.enum(["INR", "USD", "EUR", "GBP", "AED"]).default("INR"),
  paymentMethod: z.enum([
    "CREDIT_CARD", "DEBIT_CARD", "UPI", "BANK_TRANSFER",
    "WALLET", "AUTO_DEBIT", "CASH", "OTHER",
  ]).nullable().optional(),
  autoDebit: z.boolean().default(false),
  prepaymentAllowed: z.boolean().default(true),
  notes: z.string().max(500).nullable().optional(),
  remindBeforeDays: z.number().int().min(0).max(30).default(3),
})

export const updateLoanSchema = createLoanSchema.partial()

export type CreateLoanInput = z.infer<typeof createLoanSchema>
export type UpdateLoanInput = z.infer<typeof updateLoanSchema>
