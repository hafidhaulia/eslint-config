// @path src/server/bookings/create-booking.ts
// @why The comment hides a real type error: the repository needs a Date, but it gets the raw string of the form.
interface BookingInput {
  roomId: string
  guestEmail: string
  checkIn: string
  nights: number
}

interface BookingRecord {
  roomId: string
  guestEmail: string
  checkIn: Date
  nights: number
}

interface BookingRepository {
  insert(record: BookingRecord): Promise<{ id: string }>
}

export async function createBooking(repository: BookingRepository, input: BookingInput) {
  if (input.nights < 1 || input.nights > 30) {
    throw new RangeError('A booking has 1 to 30 nights')
  }

  const booking = await repository.insert({
    roomId: input.roomId,
    guestEmail: input.guestEmail.toLowerCase(),
    // @ts-expect-error the types do not match // BAD
    checkIn: input.checkIn,
    nights: input.nights,
  })

  return booking.id
}
