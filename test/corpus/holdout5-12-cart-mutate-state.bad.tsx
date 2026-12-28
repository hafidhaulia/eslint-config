// @path src/components/restock-list.tsx
// @why Pushing into the state array and setting the same reference does not rerender.
'use client'

import { useState } from 'react'

export function RestockList() {
  const [skus, setSkus] = useState<string[]>([])
  const [value, setValue] = useState('')

  function addSku() {
    if (!value.trim()) return
    skus.push(value.trim()) // BAD
    setSkus(skus)
    setValue('')
  }

  return (
    <div>
      <input
        aria-label="SKU"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button type="button" onClick={addSku}>
        Add
      </button>
      <ul>
        {skus.map((sku) => (
          <li key={sku}>{sku}</li>
        ))}
      </ul>
    </div>
  )
}
