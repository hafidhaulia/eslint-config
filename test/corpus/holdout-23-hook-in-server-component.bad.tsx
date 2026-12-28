// @path src/app/settings/page.tsx
// @why State needs a Client Component, but the file has no 'use client' directive, so the build fails.
import { useState } from 'react'

export default function SettingsPage() {
  const [enabled, setEnabled] = useState(false) // BAD

  return (
    <main>
      <h1>Settings</h1>
      <button type="button" aria-pressed={enabled} onClick={() => setEnabled(value => !value)}>
        Email alerts
      </button>
    </main>
  )
}
