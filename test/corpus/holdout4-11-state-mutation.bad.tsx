// @path src/components/shop/cart-editor.tsx
// @why The state array is changed in place and set again, so React sees the same reference and does not render.
'use client'

import { useState } from 'react'

interface CartLine {
  sku: string
  title: string
  quantity: number
}

export function CartEditor({ initialLines, suggestion }: { initialLines: CartLine[], suggestion: CartLine }) {
  const [lines, setLines] = useState(initialLines)

  function addSuggestion() {
    lines.push(suggestion) // BAD
    setLines(lines)
  }

  function removeLine(sku: string) {
    setLines(current => current.filter(line => line.sku !== sku))
  }

  return (
    <section aria-label="Cart">
      <ul>
        {lines.map(line => (
          <li key={line.sku}>
            {`${line.title} x ${line.quantity}`}
            <button type="button" onClick={() => removeLine(line.sku)}>Remove</button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={addSuggestion}>{`Add ${suggestion.title}`}</button>
    </section>
  )
}
