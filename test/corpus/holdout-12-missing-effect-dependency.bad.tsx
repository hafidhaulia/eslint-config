// @path src/components/unread-title.tsx
// @why The effect reads unreadCount but does not list it, so the page title never updates.
'use client'

import { useEffect } from 'react'

export function UnreadTitle({ unreadCount }: { unreadCount: number }) {
  useEffect(() => {
    document.title = unreadCount > 0 ? `(${unreadCount}) Inbox` : 'Inbox'
  }, []) // BAD

  return <h1>Inbox</h1>
}
