// @path src/components/shop/cart-summary.tsx
// @why In zustand 5 a selector that returns a new object each time causes an infinite render loop.
'use client'

import { create } from 'zustand'

interface CartLine {
  sku: string
  priceCents: number
  quantity: number
}

interface CartState {
  lines: CartLine[]
  currency: string
  clear: () => void
}

const useCartStore = create<CartState>()(set => ({
  lines: [],
  currency: 'EUR',
  clear: () => set({ lines: [] }),
}))

export function CartSummary() {
  const { lines, currency } = useCartStore(state => ({ lines: state.lines, currency: state.currency })) // BAD
  const clear = useCartStore(state => state.clear)
  const totalCents = lines.reduce((sum, line) => sum + line.priceCents * line.quantity, 0)
  const total = new Intl.NumberFormat('en', { style: 'currency', currency }).format(totalCents / 100)

  return (
    <aside>
      <p>{`Total: ${total}`}</p>
      <button type="button" onClick={clear}>Empty cart</button>
    </aside>
  )
}
