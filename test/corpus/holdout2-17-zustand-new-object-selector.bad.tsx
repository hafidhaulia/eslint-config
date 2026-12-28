// @path src/components/cart/cart-badge.tsx
// @why The selector returns a new object each time, which makes zustand 5 render in an endless loop.
'use client'

import { create } from 'zustand'

type CartItem = { sku: string, quantity: number }

type CartState = {
  items: CartItem[]
  isOpen: boolean
  toggle: () => void
  add: (sku: string) => void
}

const useCartStore = create<CartState>()(set => ({
  items: [],
  isOpen: false,
  toggle: () => {
    set(state => ({ isOpen: !state.isOpen }))
  },
  add: (sku) => {
    set(state => ({ items: [...state.items, { sku, quantity: 1 }] }))
  },
}))

export function CartBadge() {
  const { items, toggle } = useCartStore(state => ({ items: state.items, toggle: state.toggle })) // BAD
  const count = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <button type="button" onClick={toggle} aria-label={`Cart, ${count} items`}>
      {count}
    </button>
  )
}
