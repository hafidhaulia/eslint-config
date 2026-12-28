// @path src/components/customer-card.tsx
// @why No cancellation guard, so a slow response for an old customer overwrites the new one.
'use client'

import { useEffect, useState } from 'react'

type Customer = { id: string; name: string; plan: string }

export function CustomerCard({ customerId }: { customerId: string }) {
  const [customer, setCustomer] = useState<Customer | null>(null)

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/customers/${customerId}`)
      if (!res.ok) throw new Error('Failed to load customer')
      const data = (await res.json()) as Customer
      setCustomer(data) // BAD
    }

    load().catch((error: unknown) => console.error(error))
  }, [customerId])

  if (!customer) return <p>Loading</p>

  return (
    <article>
      <h2>{customer.name}</h2>
      <p>{customer.plan}</p>
    </article>
  )
}
