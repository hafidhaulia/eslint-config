// @path src/components/a.tsx
// @why State is changed in place
'use client'

import { useState } from 'react'

export function A() {
  const [items, setItems] = useState<string[]>([])
  const add = () => {
    items.push('x') // BAD
    setItems(items)
  }
  return <button type="button" onClick={add}>{items.length}</button>
}
