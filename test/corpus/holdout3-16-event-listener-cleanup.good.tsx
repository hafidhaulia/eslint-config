// @path src/components/offline-banner.tsx
// @why Listeners are removed in cleanup and the empty dependency list is correct.
'use client'

import { useEffect, useState } from 'react'

export function OfflineBanner() {
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine)

    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)

    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  if (!offline) {
    return null
  }

  return <p role="alert">You are offline. Payments are paused.</p>
}
