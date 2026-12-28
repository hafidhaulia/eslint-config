// @path src/components/reports/filter-builder.tsx
// @why Rows can be removed and hold uncontrolled inputs, so an index key moves typed text to the wrong row.
'use client'

import { useState } from 'react'

interface Filter {
  id: string
  column: string
}

export function FilterBuilder({ columns }: { columns: string[] }) {
  const [filters, setFilters] = useState<Filter[]>([])

  const addFilter = (column: string) => {
    setFilters(current => [...current, { id: crypto.randomUUID(), column }])
  }

  const removeFilter = (id: string) => {
    setFilters(current => current.filter(filter => filter.id !== id))
  }

  return (
    <div>
      {columns.map(column => (
        <button key={column} type="button" onClick={() => addFilter(column)}>{`Filter by ${column}`}</button>
      ))}
      {filters.map((filter, index) => (
        <div key={index}> {/* BAD */}
          <label>
            {filter.column}
            <input name={`filter-${filter.id}`} defaultValue="" />
          </label>
          <button type="button" onClick={() => removeFilter(filter.id)}>Remove</button>
        </div>
      ))}
    </div>
  )
}
