// @path src/components/order-panel.tsx
// @why The hook runs only when an order exists, so React crashes when the order arrives later.
'use client'

import { useState } from 'react'

interface Order {
  id: string
  notes: string
}

export function OrderPanel({ order }: { order: Order | null }) {
  if (order === null) {
    return <p>Select an order</p>
  }

  const [expanded, setExpanded] = useState(false) // BAD

  return (
    <section>
      <button type="button" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>
        {order.id}
      </button>
      {expanded ? <p>{order.notes}</p> : null}
    </section>
  )
}
