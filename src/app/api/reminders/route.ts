import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createReminderSchema } from "@/lib/validators/reminder"
import { ZodError } from "zod"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const status = searchParams.get("status")
    const referenceType = searchParams.get("referenceType")
    const referenceId = searchParams.get("referenceId")

    const where: Record<string, string> = {}
    if (status) where.status = status
    if (referenceType) where.referenceType = referenceType
    if (referenceId) where.referenceId = referenceId

    const reminders = await prisma.reminder.findMany({
      where,
      orderBy: { reminderDate: "asc" },
    })

    return NextResponse.json(reminders)
  } catch {
    return NextResponse.json({ error: "Failed to fetch reminders" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = createReminderSchema.parse(body)

    const reminder = await prisma.reminder.create({
      data: {
        ...validated,
        reminderDate: new Date(validated.reminderDate),
      },
    })

    return NextResponse.json(reminder, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to create reminder" }, { status: 500 })
  }
}
