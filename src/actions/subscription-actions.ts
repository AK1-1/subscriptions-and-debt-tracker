"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { createSubscriptionSchema, updateSubscriptionSchema, type CreateSubscriptionInput } from "@/lib/validators/subscription"

export async function createSubscription(data: CreateSubscriptionInput) {
  const validated = createSubscriptionSchema.parse(data)

  const subscription = await prisma.subscription.create({
    data: {
      ...validated,
      nextDueDate: new Date(validated.nextDueDate),
      trialEndDate: validated.trialEndDate ? new Date(validated.trialEndDate) : null,
    },
  })

  revalidatePath("/subscriptions")
  revalidatePath("/")
  return subscription
}

export async function updateSubscription(id: string, data: unknown) {
  const validated = updateSubscriptionSchema.parse(data)

  const updateData: Record<string, unknown> = { ...validated }
  if (validated.nextDueDate) updateData.nextDueDate = new Date(validated.nextDueDate)
  if (validated.trialEndDate !== undefined) {
    updateData.trialEndDate = validated.trialEndDate ? new Date(validated.trialEndDate) : null
  }

  const subscription = await prisma.subscription.update({
    where: { id },
    data: updateData,
  })

  revalidatePath("/subscriptions")
  revalidatePath("/")
  return subscription
}

export async function deleteSubscription(id: string) {
  await prisma.subscription.delete({ where: { id } })
  revalidatePath("/subscriptions")
  revalidatePath("/")
  return { success: true }
}
