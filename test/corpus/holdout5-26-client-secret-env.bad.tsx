// @path src/components/send-test-notification.tsx
// @why A client component reads a server-only env variable, which is undefined in the browser.
'use client'

import { useState } from 'react'

export function SendTestNotification({ userId }: { userId: string }) {
  const [status, setStatus] = useState<'idle' | 'sent' | 'failed'>('idle')

  async function send() {
    const res = await fetch('https://push.example.com/send', {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.PUSH_SECRET_KEY}` }, // BAD
      body: JSON.stringify({ userId, message: 'Test' }),
    })
    setStatus(res.ok ? 'sent' : 'failed')
  }

  return (
    <button type="button" onClick={() => void send()}>
      {status === 'idle' ? 'Send test' : status}
    </button>
  )
}
