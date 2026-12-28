// @path src/stores/cart-store.ts
// @why A typed Zustand store with the persist middleware and immutable updates.
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

interface CartItem {
  id: string
  name: string
  quantity: number
}

interface CartState {
  addItem: (item: Omit<CartItem, 'quantity'>) => void
  clear: () => void
  items: CartItem[]
  removeItem: (id: string) => void
}

export const useCartStore = create<CartState>()(
  persist(
    set => ({
      addItem: item =>
        set((state) => {
          const existing = state.items.find(({ id }) => id === item.id)
          if (!existing) {
            return { items: [...state.items, { ...item, quantity: 1 }] }
          }
          return {
            items: state.items.map(current =>
              current.id === item.id ? { ...current, quantity: current.quantity + 1 } : current),
          }
        }),
      clear: () => set({ items: [] }),
      items: [],
      removeItem: id => set(state => ({ items: state.items.filter(item => item.id !== id) })),
    }),
    {
      name: 'cart',
      partialize: state => ({ items: state.items }),
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
