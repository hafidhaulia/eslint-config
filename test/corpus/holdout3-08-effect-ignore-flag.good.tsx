// @path src/components/payments-table.tsx
// @why The effect lists all dependencies and ignores stale responses in cleanup.
'use client'

import { useEffect, useState } from 'react'

interface Payment {
  id: string
  amount: string
}

declare function listPayments(merchantId: string, status: string): Promise<Payment[]>

export function PaymentsTable({ merchantId }: { merchantId: string }) {
  const [status, setStatus] = useState('all')
  const [payments, setPayments] = useState<Payment[]>([])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const result = await listPayments(merchantId, status)
        if (!ignore) {
          setPayments(result)
          setFailed(false)
        }
      }
      catch {
        if (!ignore) {
          setFailed(true)
        }
      }
    }

    void load()
    return () => {
      ignore = true
    }
  }, [merchantId, status])

  return (
    <section>
      <select aria-label="Status" value={status} onChange={e => setStatus(e.target.value)}>
        <option value="all">All</option>
        <option value="failed">Failed</option>
      </select>
      {failed && <p role="alert">Could not load payments</p>}
      <ul>
        {payments.map(p => <li key={p.id}>{p.amount}</li>)}
      </ul>
    </section>
  )
}
