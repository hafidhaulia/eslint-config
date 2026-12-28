// @path src/components/booking/guest-picker.tsx
// @why The hook runs only when the room exists, so React throws when room changes from null to a value.
'use client'

import { useState } from 'react'

interface Room {
  id: string
  name: string
  maxGuests: number
}

interface GuestPickerProps {
  room: Room | null
  onConfirm: (guests: number) => void
}

export function GuestPicker({ room, onConfirm }: GuestPickerProps) {
  if (!room) {
    return <p>Select a room first.</p>
  }

  const [guests, setGuests] = useState(1) // BAD

  return (
    <fieldset>
      <legend>{room.name}</legend>
      <button type="button" disabled={guests <= 1} onClick={() => setGuests(guests - 1)}>
        Remove guest
      </button>
      <output>{guests}</output>
      <button type="button" disabled={guests >= room.maxGuests} onClick={() => setGuests(guests + 1)}>
        Add guest
      </button>
      <button type="button" onClick={() => onConfirm(guests)}>Confirm</button>
    </fieldset>
  )
}
