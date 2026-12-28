// @path src/components/balance-card.tsx
// @why Client components cannot be async functions.
'use client'

import { useState } from 'react'

interface Balance {
  availableCents: number
  currency: string
}

declare function getBalance(merchantId: string): Promise<Balance>

export async function BalanceCard({ merchantId }: { merchantId: string }) { // BAD
  const balance = await getBalance(merchantId)
  const [hidden, setHidden] = useState(false)

  return (
    <section>
      <h2>Available balance</h2>
      <p>
        {hidden ? '••••' : `${balance.currency} ${(balance.availableCents / 100).toFixed(2)}`}
      </p>
      <button type="button" onClick={() => setHidden(!hidden)}>
        {hidden ? 'Show' : 'Hide'}
      </button>
    </section>
  )
}
