import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createCreditCardSchema } from "@/lib/validators/credit-card"
import { ZodError } from "zod"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const issuer = searchParams.get("issuer")

    const where: Record<string, string> = {}
    if (issuer) where.issuer = issuer

    const cards = await prisma.creditCard.findMany({
      where,
      orderBy: { nextDueDate: "asc" },
    })

    return NextResponse.json(cards)
  } catch {
    return NextResponse.json({ error: "Failed to fetch credit cards" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = createCreditCardSchema.parse(body)

    const card = await prisma.creditCard.create({
      data: {
        ...validated,
        nextDueDate: new Date(validated.nextDueDate),
        billingCycleStart: validated.billingCycleStart ? new Date(validated.billingCycleStart) : null,
        billingCycleEnd: validated.billingCycleEnd ? new Date(validated.billingCycleEnd) : null,
        annualFeeDueDate: validated.annualFeeDueDate ? new Date(validated.annualFeeDueDate) : null,
      },
    })

    return NextResponse.json(card, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to create credit card" }, { status: 500 })
  }
}
