// @path src/app/settings/notifications/page.tsx
// @why The page uses state and an event handler but has no 'use client', so the App Router build fails.
import { useState } from 'react'

const channels = [
  { id: 'email', label: 'Email' },
  { id: 'push', label: 'Push' },
  { id: 'sms', label: 'Text message' },
]

export default function NotificationSettingsPage() {
  const [enabled, setEnabled] = useState<string[]>(['email']) // BAD

  function toggle(id: string) {
    setEnabled(current => current.includes(id)
      ? current.filter(item => item !== id)
      : [...current, id])
  }

  return (
    <main>
      <h1>Notifications</h1>
      {channels.map(channel => (
        <label key={channel.id}>
          <input
            type="checkbox"
            checked={enabled.includes(channel.id)}
            onChange={() => toggle(channel.id)}
          />
          {channel.label}
        </label>
      ))}
    </main>
  )
}
