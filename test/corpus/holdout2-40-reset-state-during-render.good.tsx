// @path src/components/data/paginated-list.tsx
// @why State is changed during render behind a guard, the pattern that the React docs give for a changed prop.
'use client'

import { useState } from 'react'

type Item = { id: string, label: string }

const PAGE_SIZE = 10

export function PaginatedList({ items, filter }: { items: Item[], filter: string }) {
  const [page, setPage] = useState(0)
  const [previousFilter, setPreviousFilter] = useState(filter)

  if (filter !== previousFilter) {
    setPreviousFilter(filter)
    setPage(0)
  }

  const matches = items.filter(item => item.label.toLowerCase().includes(filter.toLowerCase()))
  const visible = matches.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
  const hasNextPage = (page + 1) * PAGE_SIZE < matches.length

  return (
    <section>
      <ul>
        {visible.map(item => <li key={item.id}>{item.label}</li>)}
      </ul>
      <button
        type="button"
        disabled={!hasNextPage}
        onClick={() => {
          setPage(current => current + 1)
        }}
      >
        Next
      </button>
    </section>
  )
}
