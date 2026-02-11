import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { updateReminderSchema } from "@/lib/validators/reminder"
import { ZodError } from "zod"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const reminder = await prisma.reminder.findUnique({ where: { id } })
    if (!reminder) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return NextResponse.json(reminder)
  } catch {
    return NextResponse.json({ error: "Failed to fetch reminder" }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const body = await request.json()
    const validated = updateReminderSchema.parse(body)

    const data: Record<string, unknown> = { ...validated }
    if (validated.reminderDate) data.reminderDate = new Date(validated.reminderDate)

    const reminder = await prisma.reminder.update({ where: { id }, data })
    return NextResponse.json(reminder)
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to update reminder" }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    await prisma.reminder.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to delete reminder" }, { status: 500 })
  }
}
