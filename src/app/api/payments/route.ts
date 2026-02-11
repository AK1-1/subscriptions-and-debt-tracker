import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createPaymentSchema } from "@/lib/validators/payment"
import { ZodError } from "zod"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const referenceType = searchParams.get("referenceType")
    const referenceId = searchParams.get("referenceId")
    const status = searchParams.get("status")
    const limit = searchParams.get("limit")

    const where: Record<string, string> = {}
    if (referenceType) where.referenceType = referenceType
    if (referenceId) where.referenceId = referenceId
    if (status) where.status = status

    const payments = await prisma.paymentHistory.findMany({
      where,
      orderBy: { paidDate: "desc" },
      take: limit ? parseInt(limit, 10) : 50,
    })

    return NextResponse.json(payments)
  } catch {
    return NextResponse.json({ error: "Failed to fetch payments" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = createPaymentSchema.parse(body)

    const payment = await prisma.paymentHistory.create({
      data: {
        ...validated,
        paidDate: new Date(validated.paidDate),
      },
    })

    return NextResponse.json(payment, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to create payment" }, { status: 500 })
  }
}
