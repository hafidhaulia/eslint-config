// @path src/components/filter-bar.tsx
// @why The object selector is wrapped in useShallow, so it does not loop.
'use client'

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

interface FilterState {
  query: string
  status: string
  setQuery: (query: string) => void
}

const useFilters = create<FilterState>()(set => ({
  query: '',
  status: 'all',
  setQuery: query => set({ query }),
}))

export function FilterBar() {
  const { query, status, setQuery } = useFilters(
    useShallow(state => ({ query: state.query, status: state.status, setQuery: state.setQuery })),
  )

  return (
    <div>
      <input aria-label="Search" value={query} onChange={e => setQuery(e.target.value)} />
      <span>Status: {status}</span>
    </div>
  )
}
