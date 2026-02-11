import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { updatePaymentSchema } from "@/lib/validators/payment"
import { ZodError } from "zod"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const payment = await prisma.paymentHistory.findUnique({ where: { id } })
    if (!payment) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return NextResponse.json(payment)
  } catch {
    return NextResponse.json({ error: "Failed to fetch payment" }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const body = await request.json()
    const validated = updatePaymentSchema.parse(body)

    const data: Record<string, unknown> = { ...validated }
    if (validated.paidDate) data.paidDate = new Date(validated.paidDate)

    const payment = await prisma.paymentHistory.update({ where: { id }, data })
    return NextResponse.json(payment)
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to update payment" }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    await prisma.paymentHistory.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to delete payment" }, { status: 500 })
  }
}
