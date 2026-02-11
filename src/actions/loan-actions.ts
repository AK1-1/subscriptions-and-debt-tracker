"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { createLoanSchema, updateLoanSchema, type CreateLoanInput } from "@/lib/validators/loan"

export async function createLoan(data: CreateLoanInput) {
  const validated = createLoanSchema.parse(data)

  const loan = await prisma.loan.create({
    data: {
      ...validated,
      nextDueDate: new Date(validated.nextDueDate),
    },
  })

  revalidatePath("/loans")
  revalidatePath("/")
  return loan
}

export async function updateLoan(id: string, data: unknown) {
  const validated = updateLoanSchema.parse(data)

  const updateData: Record<string, unknown> = { ...validated }
  if (validated.nextDueDate) updateData.nextDueDate = new Date(validated.nextDueDate)

  const loan = await prisma.loan.update({
    where: { id },
    data: updateData,
  })

  revalidatePath("/loans")
  revalidatePath("/")
  return loan
}

export async function deleteLoan(id: string) {
  await prisma.loan.delete({ where: { id } })
  revalidatePath("/loans")
  revalidatePath("/")
  return { success: true }
}
