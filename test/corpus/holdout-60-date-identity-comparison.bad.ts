// @path src/lib/bookings/find-booking.ts
// @why === compares Date objects by reference, so a booking with the same start time is never found.
interface Booking {
  id: string
  startsAt: Date
}

export function findBookingAt(bookings: readonly Booking[], startsAt: Date): Booking | undefined {
  return bookings.find(booking => booking.startsAt === startsAt) // BAD
}
