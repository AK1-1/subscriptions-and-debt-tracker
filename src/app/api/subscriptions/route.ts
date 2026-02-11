import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createSubscriptionSchema } from "@/lib/validators/subscription"
import { ZodError } from "zod"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const status = searchParams.get("status")
    const category = searchParams.get("category")
    const currency = searchParams.get("currency")

    const where: Record<string, string> = {}
    if (status) where.status = status
    if (category) where.category = category
    if (currency) where.currency = currency

    const subscriptions = await prisma.subscription.findMany({
      where,
      orderBy: { nextDueDate: "asc" },
    })

    return NextResponse.json(subscriptions)
  } catch {
    return NextResponse.json({ error: "Failed to fetch subscriptions" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = createSubscriptionSchema.parse(body)

    const subscription = await prisma.subscription.create({
      data: {
        ...validated,
        nextDueDate: new Date(validated.nextDueDate),
        trialEndDate: validated.trialEndDate ? new Date(validated.trialEndDate) : null,
      },
    })

    return NextResponse.json(subscription, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to create subscription" }, { status: 500 })
  }
}
