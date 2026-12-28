// @path src/components/pay-button.tsx
// @why A server secret is read in a client component, where it is either undefined or leaked into the bundle.
'use client'

import { useState } from 'react'

export function PayButton({ orderId }: { orderId: string }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function pay() {
    setPending(true)
    try {
      const response = await fetch('https://api.payments.example.com/v1/sessions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.PAYMENT_SECRET_KEY ?? ''}` }, // BAD
        body: JSON.stringify({ orderId }),
      })
      if (!response.ok) {
        setError('Payment could not start')
      }
    }
    catch {
      setError('Network error')
    }
    finally {
      setPending(false)
    }
  }

  return (
    <div>
      <button type="button" disabled={pending} onClick={() => void pay()}>Pay now</button>
      <p role="alert">{error}</p>
    </div>
  )
}
