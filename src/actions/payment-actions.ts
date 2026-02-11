"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { createPaymentSchema, updatePaymentSchema, type CreatePaymentInput } from "@/lib/validators/payment"

export async function createPayment(data: CreatePaymentInput) {
  const validated = createPaymentSchema.parse(data)

  const payment = await prisma.paymentHistory.create({
    data: {
      ...validated,
      paidDate: new Date(validated.paidDate),
    },
  })

  revalidatePath("/")
  return payment
}

export async function updatePayment(id: string, data: unknown) {
  const validated = updatePaymentSchema.parse(data)

  const updateData: Record<string, unknown> = { ...validated }
  if (validated.paidDate) updateData.paidDate = new Date(validated.paidDate)

  const payment = await prisma.paymentHistory.update({
    where: { id },
    data: updateData,
  })

  revalidatePath("/")
  return payment
}

export async function deletePayment(id: string) {
  await prisma.paymentHistory.delete({ where: { id } })
  revalidatePath("/")
  return { success: true }
}
