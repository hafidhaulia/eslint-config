// @path src/components/layout/announcement-bar.tsx
// @why useSyncExternalStore has a server snapshot, so localStorage is never read on the server.
'use client'

import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'announcement-dismissed'
const CHANGE_EVENT = 'announcement-change'

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange)
  window.addEventListener(CHANGE_EVENT, onChange)

  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(CHANGE_EVENT, onChange)
  }
}

function getSnapshot() {
  return localStorage.getItem(STORAGE_KEY)
}

function getServerSnapshot() {
  return null
}

export function AnnouncementBar({ id, message }: { id: string, message: string }) {
  const dismissedId = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  if (dismissedId === id) {
    return null
  }

  function dismiss() {
    localStorage.setItem(STORAGE_KEY, id)
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }

  return (
    <div role="status">
      <p>{message}</p>
      <button type="button" onClick={dismiss}>Dismiss</button>
    </div>
  )
}
