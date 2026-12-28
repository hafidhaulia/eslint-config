// @path src/hooks/use-inbox-polling.ts
// @why The interval is never cleared, so timers pile up on every change and after unmount.
'use client'

import { useEffect, useState } from 'react'

export function useInboxPolling(mailboxId: string) {
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    async function poll() {
      const res = await fetch(`/api/mailboxes/${mailboxId}/unread`)
      if (!res.ok) return
      const data = (await res.json()) as { count: number }
      setUnread(data.count)
    }

    setInterval(() => { // BAD
      poll().catch((error: unknown) => console.error(error))
    }, 5000)
  }, [mailboxId])

  return unread
}
