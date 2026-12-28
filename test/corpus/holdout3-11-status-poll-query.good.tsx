// @path src/components/payment-status.tsx
// @why react-query polls and stops once the payment reaches a final state.
'use client'

import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'

const statusSchema = z.object({
  status: z.enum(['pending', 'succeeded', 'failed']),
})

async function fetchStatus(paymentId: string, signal: AbortSignal) {
  const response = await fetch(`/api/payments/${encodeURIComponent(paymentId)}`, { signal })
  if (!response.ok) {
    throw new Error('Status request failed')
  }
  const body: unknown = await response.json()
  return statusSchema.parse(body)
}

export function PaymentStatus({ paymentId }: { paymentId: string }) {
  const { data, isError } = useQuery({
    queryKey: ['payment-status', paymentId],
    queryFn: ({ signal }) => fetchStatus(paymentId, signal),
    refetchInterval: query => (query.state.data?.status === 'pending' ? 3000 : false),
  })

  if (isError) {
    return <p role="alert">Could not check the payment</p>
  }

  return <p aria-live="polite">Payment {data?.status ?? 'pending'}</p>
}
