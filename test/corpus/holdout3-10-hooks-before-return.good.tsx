// @path src/components/merchant-summary.tsx
// @why The hook is called before the early return, so hook order is stable.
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
  const total = useMemo(
    () => payments.reduce((sum, p) => sum + p.amountCents, 0),
    [payments],
  )

  if (isLoading) {
    return <p>Loading summary</p>
  }

  return (
    <dl>
      <dt>Payments</dt>
      <dd>{payments.length}</dd>
      <dt>Total</dt>
      <dd>{(total / 100).toFixed(2)}</dd>
    </dl>
  )
}
