// @path src/components/invoice-line-items.tsx
// @why Index keys on removable rows with uncontrolled inputs leave typed values attached to the wrong row.
'use client'

import { useState } from 'react'

interface LineItem {
  description: string
  amount: string
}

export function InvoiceLineItems({ initial }: { initial: LineItem[] }) {
  const [items, setItems] = useState(initial)

  function remove(index: number) {
    setItems(current => current.filter((_, i) => i !== index))
  }

  return (
    <ul>
      {items.map((item, index) => (
        <li key={index}> {/* BAD */}
          <input aria-label="Description" name="description" defaultValue={item.description} />
          <input aria-label="Amount" name="amount" defaultValue={item.amount} />
          <button type="button" onClick={() => remove(index)}>
            Remove
          </button>
        </li>
      ))}
    </ul>
  )
}
