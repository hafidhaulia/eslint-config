// @path src/components/cart-total.tsx
// @why The total can be computed during render; copying it to state in an effect paints a stale total first.
'use client'

import { useEffect, useState } from 'react'

interface CartLine {
  id: string
  price: number
  quantity: number
}

export function CartTotal({ lines }: { lines: CartLine[] }) {
  const [total, setTotal] = useState(0)

  useEffect(() => {
    setTotal(lines.reduce((sum, line) => sum + line.price * line.quantity, 0)) // BAD
  }, [lines])

  return <p>{`Total: ${total}`}</p>
}
