// @path src/components/orders/cancel-order-button.tsx
// @why fetch does not reject on 4xx or 5xx, so a refused cancellation is shown as a success.
'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

type CancelOrderButtonProps = { orderId: string }

export function CancelOrderButton({ orderId }: CancelOrderButtonProps) {
  const router = useRouter()
  const [message, setMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleCancel() {
    startTransition(async () => {
      try {
        await fetch(`/api/orders/${encodeURIComponent(orderId)}/cancel`, { method: 'POST' }) // BAD
        setMessage('Order cancelled')
        router.refresh()
      }
      catch {
        setMessage('Could not reach the server. Try again.')
      }
    })
  }

  return (
    <div>
      <button type="button" onClick={handleCancel} disabled={isPending}>
        {isPending ? 'Cancelling…' : 'Cancel order'}
      </button>
      {message !== null && <p role="status">{message}</p>}
    </div>
  )
}
