import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { updateSubscriptionSchema } from "@/lib/validators/subscription"
import { ZodError } from "zod"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const subscription = await prisma.subscription.findUnique({ where: { id } })
    if (!subscription) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return NextResponse.json(subscription)
  } catch {
    return NextResponse.json({ error: "Failed to fetch subscription" }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const body = await request.json()
    const validated = updateSubscriptionSchema.parse(body)

    const data: Record<string, unknown> = { ...validated }
    if (validated.nextDueDate) data.nextDueDate = new Date(validated.nextDueDate)
    if (validated.trialEndDate !== undefined) {
      data.trialEndDate = validated.trialEndDate ? new Date(validated.trialEndDate) : null
    }

    const subscription = await prisma.subscription.update({ where: { id }, data })
    return NextResponse.json(subscription)
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to update subscription" }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    await prisma.subscription.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to delete subscription" }, { status: 500 })
  }
}
