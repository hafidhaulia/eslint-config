// @path src/server/bookings/group-by-start.ts
// @why Dates are compared by time value and sorted with a compare function. Looks like the Date identity and default sort bugs.
export interface Appointment {
  id: string
  startsAt: Date
  durationMinutes: number
  reminderMinutes?: number
}

export interface AppointmentGroup {
  startsAt: Date
  appointments: Appointment[]
}

const DEFAULT_REMINDER_MINUTES = 60
const MINUTE_MS = 60_000

export function groupByStart(appointments: readonly Appointment[]): AppointmentGroup[] {
  const sorted = appointments.toSorted((a, b) => a.startsAt.getTime() - b.startsAt.getTime())
  const groups: AppointmentGroup[] = []

  for (const appointment of sorted) {
    const current = groups.at(-1)
    if (current?.startsAt.getTime() === appointment.startsAt.getTime()) {
      current.appointments.push(appointment)
    }
    else {
      groups.push({ startsAt: appointment.startsAt, appointments: [appointment] })
    }
  }

  return groups
}

export function reminderTime(appointment: Appointment): Date {
  const minutes = appointment.reminderMinutes ?? DEFAULT_REMINDER_MINUTES
  return new Date(appointment.startsAt.getTime() - minutes * MINUTE_MS)
}
