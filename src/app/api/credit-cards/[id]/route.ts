import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { updateCreditCardSchema } from "@/lib/validators/credit-card"
import { ZodError } from "zod"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const card = await prisma.creditCard.findUnique({ where: { id } })
    if (!card) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return NextResponse.json(card)
  } catch {
    return NextResponse.json({ error: "Failed to fetch credit card" }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const body = await request.json()
    const validated = updateCreditCardSchema.parse(body)

    const data: Record<string, unknown> = { ...validated }
    if (validated.nextDueDate) data.nextDueDate = new Date(validated.nextDueDate)
    if (validated.billingCycleStart !== undefined) {
      data.billingCycleStart = validated.billingCycleStart ? new Date(validated.billingCycleStart) : null
    }
    if (validated.billingCycleEnd !== undefined) {
      data.billingCycleEnd = validated.billingCycleEnd ? new Date(validated.billingCycleEnd) : null
    }
    if (validated.annualFeeDueDate !== undefined) {
      data.annualFeeDueDate = validated.annualFeeDueDate ? new Date(validated.annualFeeDueDate) : null
    }

    const card = await prisma.creditCard.update({ where: { id }, data })
    return NextResponse.json(card)
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to update credit card" }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    await prisma.creditCard.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to delete credit card" }, { status: 500 })
  }
}
