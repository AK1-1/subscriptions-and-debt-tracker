import { z } from "zod"

export const createReminderSchema = z.object({
  referenceType: z.enum(["SUBSCRIPTION", "LOAN", "CREDIT_CARD"]),
  referenceId: z.string().min(1, "Reference ID is required"),
  reminderDate: z.string().min(1, "Reminder date is required"),
  reminderType: z.enum(["EMAIL", "WHATSAPP", "IN_APP"]).default("IN_APP"),
  status: z.enum(["PENDING", "SENT", "DISMISSED"]).default("PENDING"),
  message: z.string().max(500).nullable().optional(),
})

export const updateReminderSchema = createReminderSchema.partial()

export type CreateReminderInput = z.infer<typeof createReminderSchema>
export type UpdateReminderInput = z.infer<typeof updateReminderSchema>
