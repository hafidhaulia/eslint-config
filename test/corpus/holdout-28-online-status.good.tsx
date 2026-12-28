// @path src/components/online-status.tsx
// @why Reads a browser API through useSyncExternalStore with a server snapshot.
'use client'

import { useSyncExternalStore } from 'react'

function subscribe(onStoreChange: () => void) {
  window.addEventListener('online', onStoreChange)
  window.addEventListener('offline', onStoreChange)

  return () => {
    window.removeEventListener('online', onStoreChange)
    window.removeEventListener('offline', onStoreChange)
  }
}

export function useOnlineStatus(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  )
}

export function OnlineStatus() {
  const isOnline = useOnlineStatus()

  return (
    <p role="status">
      {isOnline ? 'Connected' : 'You are offline. Changes are saved when you reconnect.'}
    </p>
  )
}
