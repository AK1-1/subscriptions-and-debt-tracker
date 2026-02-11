import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { updateLoanSchema } from "@/lib/validators/loan"
import { ZodError } from "zod"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const loan = await prisma.loan.findUnique({ where: { id } })
    if (!loan) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return NextResponse.json(loan)
  } catch {
    return NextResponse.json({ error: "Failed to fetch loan" }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const body = await request.json()
    const validated = updateLoanSchema.parse(body)

    const data: Record<string, unknown> = { ...validated }
    if (validated.nextDueDate) data.nextDueDate = new Date(validated.nextDueDate)

    const loan = await prisma.loan.update({ where: { id }, data })
    return NextResponse.json(loan)
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to update loan" }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    await prisma.loan.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to delete loan" }, { status: 500 })
  }
}
