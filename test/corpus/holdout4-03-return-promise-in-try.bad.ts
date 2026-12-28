// @path src/server/room-availability.ts
// @why The promise is returned without await, so a rejection skips the catch and the cached fallback is never used.
interface Availability {
  roomId: string
  freeNights: string[]
}

interface AvailabilityClient {
  fetchRoom(roomId: string, month: string): Promise<Availability>
}

const lastKnown = new Map<string, Availability>()

export function rememberAvailability(month: string, availability: Availability) {
  lastKnown.set(`${availability.roomId}:${month}`, availability)
}

export async function getAvailability(
  client: AvailabilityClient,
  roomId: string,
  month: string,
): Promise<Availability> {
  try {
    return client.fetchRoom(roomId, month) // BAD
  }
  catch (error) {
    const cached = lastKnown.get(`${roomId}:${month}`)
    if (cached) {
      return cached
    }
    throw new Error(`Availability for room ${roomId} is unknown`, { cause: error })
  }
}
