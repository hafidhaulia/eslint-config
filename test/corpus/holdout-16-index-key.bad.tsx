// @path src/components/guest-list.tsx
// @why Rows can be removed, so an index key moves the uncontrolled input text to the wrong guest.
'use client'

import { useState } from 'react'

interface Guest {
  id: string
  name: string
}

export function GuestList({ initialGuests }: { initialGuests: Guest[] }) {
  const [guests, setGuests] = useState(initialGuests)

  function removeGuest(id: string) {
    setGuests(current => current.filter(guest => guest.id !== id))
  }

  return (
    <ul>
      {guests.map((guest, index) => (
        <li key={index}> {/* BAD */}
          <input aria-label="Guest name" name="guest" defaultValue={guest.name} />
          <button type="button" onClick={() => removeGuest(guest.id)}>Remove</button>
        </li>
      ))}
    </ul>
  )
}
