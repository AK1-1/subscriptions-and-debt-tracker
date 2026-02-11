import { z } from "zod"

export const createCreditCardSchema = z.object({
  cardName: z.string().min(1, "Card name is required").max(100),
  issuer: z.string().min(1, "Issuer is required").max(100),
  cardLastFour: z.string().length(4, "Must be exactly 4 digits").regex(/^\d{4}$/, "Must be 4 digits"),
  creditLimit: z.number().positive("Credit limit must be positive"),
  currentOutstanding: z.number().min(0).default(0),
  minimumDue: z.number().min(0).default(0),
  statementDate: z.number().int().min(1).max(31),
  dueDate: z.number().int().min(1).max(31),
  nextDueDate: z.string().min(1, "Due date is required"),
  billingCycleStart: z.string().nullable().optional(),
  billingCycleEnd: z.string().nullable().optional(),
  interestRateApr: z.number().min(0).max(100),
  currency: z.enum(["INR", "USD", "EUR", "GBP", "AED"]).default("INR"),
  rewardPointsBalance: z.number().int().min(0).default(0),
  annualFee: z.number().min(0).default(0),
  annualFeeDueDate: z.string().nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
  remindBeforeDays: z.number().int().min(0).max(30).default(5),
})

export const updateCreditCardSchema = createCreditCardSchema.partial()

export type CreateCreditCardInput = z.infer<typeof createCreditCardSchema>
export type UpdateCreditCardInput = z.infer<typeof updateCreditCardSchema>
