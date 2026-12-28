// @path src/app/dashboard/balance/page.tsx
// @why Server components may be async and await data directly.
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Balance' }

interface Balance {
  availableCents: number
  pendingCents: number
  currency: string
}

declare function requireMerchantId(): Promise<string>
declare function getBalance(merchantId: string): Promise<Balance>

export default async function BalancePage() {
  const merchantId = await requireMerchantId()
  const balance = await getBalance(merchantId)
  const format = new Intl.NumberFormat('en-US', { style: 'currency', currency: balance.currency })

  return (
    <main>
      <h1>Balance</h1>
      <dl>
        <dt>Available</dt>
        <dd>{format.format(balance.availableCents / 100)}</dd>
        <dt>Pending</dt>
        <dd>{format.format(balance.pendingCents / 100)}</dd>
      </dl>
    </main>
  )
}
