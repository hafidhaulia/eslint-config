// @path src/server/bookings/find-conflict.ts
// @why === on two Date objects compares references, so a booking with the same start is never found.
export interface Slot {
  id: string
  roomId: string
  startsAt: Date
  endsAt: Date
}

export interface SlotRequest {
  roomId: string
  startsAt: Date
  endsAt: Date
}

export class SlotConflictError extends Error {
  constructor(readonly conflictingSlotId: string) {
    super(`The time is taken by slot ${conflictingSlotId}`)
    this.name = 'SlotConflictError'
  }
}

export function assertSlotIsFree(existing: readonly Slot[], request: SlotRequest): void {
  if (request.endsAt <= request.startsAt) {
    throw new RangeError('The end must be after the start')
  }

  const conflict = existing.find(slot =>
    slot.roomId === request.roomId
    && slot.startsAt === request.startsAt, // BAD
  )

  if (conflict) {
    throw new SlotConflictError(conflict.id)
  }
}
