// @path src/stores/cart-store.ts
// @why A persisted zustand store with immutable updates.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type CartLine = { sku: string, name: string, unitPriceCents: number, quantity: number }

type CartState = {
  lines: CartLine[]
  addLine: (line: Omit<CartLine, 'quantity'>) => void
  removeLine: (sku: string) => void
  clear: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    set => ({
      lines: [],
      addLine: (line) => {
        set((state) => {
          const exists = state.lines.some(current => current.sku === line.sku)
          if (!exists) {
            return { lines: [...state.lines, { ...line, quantity: 1 }] }
          }
          return {
            lines: state.lines.map(current =>
              current.sku === line.sku ? { ...current, quantity: current.quantity + 1 } : current,
            ),
          }
        })
      },
      removeLine: (sku) => {
        set(state => ({ lines: state.lines.filter(line => line.sku !== sku) }))
      },
      clear: () => {
        set({ lines: [] })
      },
    }),
    { name: 'cart', partialize: state => ({ lines: state.lines }) },
  ),
)

export function selectTotalCents(state: CartState): number {
  return state.lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0)
}
