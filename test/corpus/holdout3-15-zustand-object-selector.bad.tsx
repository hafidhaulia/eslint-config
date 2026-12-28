// @path src/components/filter-bar.tsx
// @why In zustand 5 a selector that returns a new object every call causes an infinite render loop.
'use client'

import { create } from 'zustand'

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
  const { query, status, setQuery } = useFilters(state => ({ query: state.query, status: state.status, setQuery: state.setQuery })) // BAD

  return (
    <div>
      <input aria-label="Search" value={query} onChange={e => setQuery(e.target.value)} />
      <span>Status: {status}</span>
    </div>
  )
}
