// @path src/components/ui/data-table.tsx
// @why The sort works on a copy, and helper components are outside the component. Looks like a mutated prop.
'use client'

import type { ReactNode } from 'react'
import { useState } from 'react'

export interface Column<Row> {
  id: string
  header: string
  cell: (row: Row) => ReactNode
  compare?: (a: Row, b: Row) => number
}

interface DataTableProps<Row> {
  caption: string
  rows: readonly Row[]
  columns: readonly Column<Row>[]
  getRowId: (row: Row) => string
}

export function DataTable<Row>({ caption, rows, columns, getRowId }: DataTableProps<Row>) {
  const [sortedBy, setSortedBy] = useState<string | null>(null)
  const compare = columns.find(column => column.id === sortedBy)?.compare
  const visibleRows = compare ? [...rows].sort(compare) : rows

  return (
    <table>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map(column => (
            <th key={column.id} scope="col" aria-sort={column.id === sortedBy ? 'ascending' : undefined}>
              {column.compare
                ? <button type="button" onClick={() => setSortedBy(column.id)}>{column.header}</button>
                : column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {visibleRows.map(row => (
          <tr key={getRowId(row)}>
            {columns.map(column => <td key={column.id}>{column.cell(row)}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
