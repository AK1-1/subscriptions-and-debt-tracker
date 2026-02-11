import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createLoanSchema } from "@/lib/validators/loan"
import { ZodError } from "zod"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const type = searchParams.get("type")
    const lender = searchParams.get("lender")

    const where: Record<string, string> = {}
    if (type) where.type = type
    if (lender) where.lender = lender

    const loans = await prisma.loan.findMany({
      where,
      orderBy: { nextDueDate: "asc" },
    })

    return NextResponse.json(loans)
  } catch {
    return NextResponse.json({ error: "Failed to fetch loans" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = createLoanSchema.parse(body)

    const loan = await prisma.loan.create({
      data: {
        ...validated,
        nextDueDate: new Date(validated.nextDueDate),
      },
    })

    return NextResponse.json(loan, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to create loan" }, { status: 500 })
  }
}
