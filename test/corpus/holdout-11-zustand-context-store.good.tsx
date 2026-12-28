// @path src/components/filter-provider.tsx
// @why The Zustand guide for Next.js: a vanilla store per provider, read through a guarded hook.
'use client'

import type { ReactNode } from 'react'
import { createContext, use, useState } from 'react'
import { createStore, useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

interface FilterState {
  query: string
  setQuery: (query: string) => void
  setStatus: (status: FilterState['status']) => void
  status: 'active' | 'all' | 'archived'
}

function createFilterStore(query = '') {
  return createStore<FilterState>()(set => ({
    query,
    setQuery: nextQuery => set({ query: nextQuery }),
    setStatus: status => set({ status }),
    status: 'all',
  }))
}

const FilterContext = createContext<ReturnType<typeof createFilterStore> | null>(null)

export function FilterProvider({ children, initialQuery }: { children: ReactNode, initialQuery?: string }) {
  const [store] = useState(() => createFilterStore(initialQuery))

  return <FilterContext value={store}>{children}</FilterContext>
}

function useFilters<T>(selector: (state: FilterState) => T): T {
  const store = use(FilterContext)
  if (!store) {
    throw new Error('useFilters must be used within FilterProvider')
  }
  return useStore(store, selector)
}

export function FilterInput() {
  const { query, setQuery } = useFilters(useShallow(state => ({ query: state.query, setQuery: state.setQuery })))

  return <input type="search" aria-label="Filter" value={query} onChange={event => setQuery(event.target.value)} />
}
