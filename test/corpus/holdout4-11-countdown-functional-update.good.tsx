// @path src/components/booking/hold-timer.tsx
// @why The updater function reads the newest value, so the short dependency list is correct. Looks like a stale closure.
'use client'

import { useEffect, useState } from 'react'

interface HoldTimerProps {
  initialSeconds: number
}

function formatSeconds(total: number) {
  const minutes = Math.floor(total / 60)
  const seconds = String(total % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

export function HoldTimer({ initialSeconds }: HoldTimerProps) {
  const [remaining, setRemaining] = useState(initialSeconds)
  const isRunning = remaining > 0

  useEffect(() => {
    if (!isRunning) {
      return
    }

    const timer = setInterval(() => {
      setRemaining(current => Math.max(0, current - 1))
    }, 1000)

    return () => clearInterval(timer)
  }, [isRunning])

  return (
    <p role="timer">
      {isRunning
        ? `We hold your room for ${formatSeconds(remaining)}`
        : 'Your room is no longer on hold'}
    </p>
  )
}
