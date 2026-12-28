// @path src/components/restock-list.tsx
// @why A local copy is mutated before it is stored, so state stays immutable.
'use client'

import { useState, type SubmitEvent } from 'react'

export function RestockList() {
  const [skus, setSkus] = useState<string[]>([])
  const [value, setValue] = useState('')

  function addSku(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const sku = value.trim()
    if (!sku) return

    setSkus((current) => {
      const next = [...current.filter((item) => item !== sku), sku]
      next.sort((a, b) => a.localeCompare(b))
      return next
    })
    setValue('')
  }

  return (
    <form onSubmit={addSku}>
      <input
        aria-label="SKU"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button type="submit">Add</button>
      <ul>
        {skus.map((sku) => (
          <li key={sku}>{sku}</li>
        ))}
      </ul>
    </form>
  )
}
