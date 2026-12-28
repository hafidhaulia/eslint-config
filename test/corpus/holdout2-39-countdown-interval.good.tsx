// @path src/components/auth/resend-code-button.tsx
// @why The interval uses an updater function and is cleared, so it has no stale value and no leak.
'use client'

import { useEffect, useState } from 'react'

const COOLDOWN_SECONDS = 30

export function ResendCodeButton({ onResend }: { onResend: () => void }) {
  const [secondsLeft, setSecondsLeft] = useState(COOLDOWN_SECONDS)
  const isCoolingDown = secondsLeft > 0

  useEffect(() => {
    if (!isCoolingDown) {
      return
    }

    const interval = setInterval(() => {
      setSecondsLeft(current => current - 1)
    }, 1_000)

    return () => {
      clearInterval(interval)
    }
  }, [isCoolingDown])

  function handleClick() {
    onResend()
    setSecondsLeft(COOLDOWN_SECONDS)
  }

  return (
    <button type="button" disabled={isCoolingDown} onClick={handleClick}>
      {isCoolingDown ? `Send again in ${secondsLeft}s` : 'Send code again'}
    </button>
  )
}
