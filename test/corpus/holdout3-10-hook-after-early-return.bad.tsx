// @path src/components/merchant-summary.tsx
// @why useMemo runs only after the early return is skipped, which breaks hook order.
'use client'

import { useMemo } from 'react'

interface Payment {
  id: string
  amountCents: number
}

interface Props {
  payments: Payment[]
  isLoading: boolean
}

export function MerchantSummary({ payments, isLoading }: Props) {
  if (isLoading) {
    return <p>Loading summary</p>
  }

  const total = useMemo( // BAD
    () => payments.reduce((sum, p) => sum + p.amountCents, 0),
    [payments],
  )

  return (
    <dl>
      <dt>Payments</dt>
      <dd>{payments.length}</dd>
      <dt>Total</dt>
      <dd>{(total / 100).toFixed(2)}</dd>
    </dl>
  )
}
