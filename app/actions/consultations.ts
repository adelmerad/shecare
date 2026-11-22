"use server"

import { Prisma } from "@prisma/client"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { requireUserId } from "@/lib/session"
import { parseForm, type ActionState } from "@/lib/action-state"
import { bookingSchema } from "@/lib/validation"
import { blockedStarts, checkSlot, combineDateTime, overlaps } from "@/lib/booking"

class BookingConflict extends Error {}

export async function bookAppointment(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const userId = await requireUserId()
  const parsed = parseForm(bookingSchema, formData)
  if (!parsed.success) return parsed.state
  const { specialistId, mode, date, time, notes } = parsed.data

  const specialist = await db.specialist.findUnique({ where: { id: specialistId } })
  if (!specialist) return { ok: false, message: "This specialist is not available." }
  if (!specialist.modes.includes(mode)) {
    return { ok: false, errors: { mode: `${specialist.name} does not offer this consultation type` } }
  }

  const startsAt = combineDateTime(date, time)
  const slot = checkSlot(startsAt, specialist.durationMin)
  if (!slot.ok) return { ok: false, errors: { time: slot.reason } }

  try {
    // Serializable transaction: two users cannot book the same slot concurrently
    await db.$transaction(
      async (tx) => {
        const dayStart = new Date(startsAt.getFullYear(), startsAt.getMonth(), startsAt.getDate())
        const dayEnd = new Date(dayStart)
        dayEnd.setDate(dayEnd.getDate() + 1)

        const sameDay = await tx.appointment.findMany({
          where: {
            status: "SCHEDULED",
            startsAt: { gte: dayStart, lt: dayEnd },
            OR: [{ specialistId }, { userId }],
          },
          include: { specialist: { select: { durationMin: true } } },
        })

        const clash = sameDay.some((a) =>
          overlaps(a.startsAt, a.specialist.durationMin, startsAt, specialist.durationMin),
        )
        if (clash) throw new BookingConflict()

        await tx.appointment.create({ data: { userId, specialistId, mode, startsAt, notes } })
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
  } catch (error) {
    const isSerializationFailure = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034"
    if (error instanceof BookingConflict || isSerializationFailure) {
      return { ok: false, errors: { time: "This slot was just taken or overlaps another appointment." } }
    }
    throw error
  }

  revalidatePath("/consultations")
  revalidatePath("/dashboard")
  return { ok: true, message: `Booked with ${specialist.name}.` }
}

export async function cancelAppointment(id: string) {
  const userId = await requireUserId()
  await db.appointment.updateMany({
    where: { id, userId, status: "SCHEDULED", startsAt: { gt: new Date() } },
    data: { status: "CANCELLED" },
  })
  revalidatePath("/consultations")
  revalidatePath("/dashboard")
}

/**
 * Start times the booking form must grey out for a specialist on a given day:
 * every time that would overlap one of the specialist's appointments or one of
 * the user's own appointments (the same rules bookAppointment checks).
 */
export async function takenSlots(specialistId: string, date: string): Promise<string[]> {
  const userId = await requireUserId()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return []

  const specialist = await db.specialist.findUnique({ where: { id: specialistId }, select: { durationMin: true } })
  if (!specialist) return []

  const dayStart = combineDateTime(date, "00:00")
  const dayEnd = new Date(dayStart)
  dayEnd.setDate(dayEnd.getDate() + 1)

  const appointments = await db.appointment.findMany({
    where: {
      status: "SCHEDULED",
      startsAt: { gte: dayStart, lt: dayEnd },
      OR: [{ specialistId }, { userId }],
    },
    select: { startsAt: true, specialist: { select: { durationMin: true } } },
  })
  return blockedStarts(
    date,
    specialist.durationMin,
    appointments.map((a) => ({ startsAt: a.startsAt, durationMin: a.specialist.durationMin })),
  )
}
