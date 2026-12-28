// @path src/components/notification-settings.tsx
// @why A component defined inside render remounts on every state change and loses focus and state.
'use client'

import { useState } from 'react'

export function NotificationSettings({ email }: { email: string }) {
  const [address, setAddress] = useState(email)

  function AddressField() { // BAD
    return (
      <label>
        Send alerts to
        <input value={address} onChange={(e) => setAddress(e.target.value)} />
      </label>
    )
  }

  return (
    <form action="/api/notifications" method="post">
      <AddressField />
      <input type="hidden" name="email" value={address} />
      <button type="submit">Save</button>
    </form>
  )
}
