// @path src/components/payment-status.tsx
// @why The polling interval is never cleared, so it keeps running after unmount and stacks on each id change.
'use client'

import { useEffect, useState } from 'react'

type Status = 'pending' | 'succeeded' | 'failed'

declare function fetchStatus(paymentId: string): Promise<Status>

export function PaymentStatus({ paymentId }: { paymentId: string }) {
  const [status, setStatus] = useState<Status>('pending')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setInterval(() => { // BAD
      fetchStatus(paymentId)
        .then(setStatus)
        .catch(() => setError('Could not check the payment'))
    }, 3000)
  }, [paymentId])

  if (error !== null) {
    return <p role="alert">{error}</p>
  }

  return <p aria-live="polite">Payment {status}</p>
}
