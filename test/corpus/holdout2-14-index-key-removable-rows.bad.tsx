// @path src/components/invoices/line-items-editor.tsx
// @why Rows can be removed from the middle, so with index keys the typed text moves to the wrong row.
'use client'

import { useState } from 'react'

type LineItem = { id: string, description: string }

export function LineItemsEditor({ initialItems }: { initialItems: LineItem[] }) {
  const [items, setItems] = useState(initialItems)

  function addItem() {
    setItems(current => [...current, { id: crypto.randomUUID(), description: '' }])
  }

  function removeItem(id: string) {
    setItems(current => current.filter(item => item.id !== id))
  }

  return (
    <fieldset>
      <legend>Line items</legend>
      {items.map((item, index) => (
        // BAD-NEXT
        <div key={index}>
          <input name="description" aria-label="Description" defaultValue={item.description} />
          <button
            type="button"
            onClick={() => {
              removeItem(item.id)
            }}
          >
            Remove
          </button>
        </div>
      ))}
      <button type="button" onClick={addItem}>Add item</button>
    </fieldset>
  )
}
