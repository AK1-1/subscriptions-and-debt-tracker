"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { createReminderSchema, updateReminderSchema, type CreateReminderInput } from "@/lib/validators/reminder"

export async function createReminder(data: CreateReminderInput) {
  const validated = createReminderSchema.parse(data)

  const reminder = await prisma.reminder.create({
    data: {
      ...validated,
      reminderDate: new Date(validated.reminderDate),
    },
  })

  revalidatePath("/")
  return reminder
}

export async function updateReminder(id: string, data: unknown) {
  const validated = updateReminderSchema.parse(data)

  const updateData: Record<string, unknown> = { ...validated }
  if (validated.reminderDate) updateData.reminderDate = new Date(validated.reminderDate)

  const reminder = await prisma.reminder.update({
    where: { id },
    data: updateData,
  })

  revalidatePath("/")
  return reminder
}

export async function deleteReminder(id: string) {
  await prisma.reminder.delete({ where: { id } })
  revalidatePath("/")
  return { success: true }
}

export async function dismissReminder(id: string) {
  const reminder = await prisma.reminder.update({
    where: { id },
    data: { status: "DISMISSED" },
  })

  revalidatePath("/")
  return reminder
}
