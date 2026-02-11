"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { createCreditCardSchema, updateCreditCardSchema, type CreateCreditCardInput } from "@/lib/validators/credit-card"

export async function createCreditCard(data: CreateCreditCardInput) {
  const validated = createCreditCardSchema.parse(data)

  const card = await prisma.creditCard.create({
    data: {
      ...validated,
      nextDueDate: new Date(validated.nextDueDate),
      billingCycleStart: validated.billingCycleStart ? new Date(validated.billingCycleStart) : null,
      billingCycleEnd: validated.billingCycleEnd ? new Date(validated.billingCycleEnd) : null,
      annualFeeDueDate: validated.annualFeeDueDate ? new Date(validated.annualFeeDueDate) : null,
    },
  })

  revalidatePath("/credit-cards")
  revalidatePath("/")
  return card
}

export async function updateCreditCard(id: string, data: unknown) {
  const validated = updateCreditCardSchema.parse(data)

  const updateData: Record<string, unknown> = { ...validated }
  if (validated.nextDueDate) updateData.nextDueDate = new Date(validated.nextDueDate)
  if (validated.billingCycleStart !== undefined) {
    updateData.billingCycleStart = validated.billingCycleStart ? new Date(validated.billingCycleStart) : null
  }
  if (validated.billingCycleEnd !== undefined) {
    updateData.billingCycleEnd = validated.billingCycleEnd ? new Date(validated.billingCycleEnd) : null
  }
  if (validated.annualFeeDueDate !== undefined) {
    updateData.annualFeeDueDate = validated.annualFeeDueDate ? new Date(validated.annualFeeDueDate) : null
  }

  const card = await prisma.creditCard.update({
    where: { id },
    data: updateData,
  })

  revalidatePath("/credit-cards")
  revalidatePath("/")
  return card
}

export async function deleteCreditCard(id: string) {
  await prisma.creditCard.delete({ where: { id } })
  revalidatePath("/credit-cards")
  revalidatePath("/")
  return { success: true }
}
