// @path src/app/settings/webhooks/page.tsx
// @why A client component cannot export metadata, and Next.js fails the build.
'use client'

import type { Metadata } from 'next'
import { useState } from 'react'

export const metadata: Metadata = { title: 'Webhook settings' } // BAD

export default function WebhookSettingsPage() {
  const [url, setUrl] = useState('')
  const valid = url.startsWith('https://')

  return (
    <main>
      <h1>Webhooks</h1>
      <label htmlFor="endpoint">Endpoint URL</label>
      <input id="endpoint" type="url" value={url} onChange={e => setUrl(e.target.value)} />
      <button type="button" disabled={!valid}>
        Save
      </button>
    </main>
  )
}
