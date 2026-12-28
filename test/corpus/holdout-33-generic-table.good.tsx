// @path src/components/data-table.tsx
// @why A generic component with render functions, which are not components defined during render.
import type { Key, ReactNode } from 'react'

export interface Column<Row> {
  align?: 'end' | 'start'
  header: string
  id: string
  render: (row: Row) => ReactNode
}

interface DataTableProps<Row> {
  caption: string
  columns: readonly Column<Row>[]
  emptyMessage?: string
  getRowKey: (row: Row) => Key
  rows: readonly Row[]
}

export function DataTable<Row>({
  caption,
  columns,
  emptyMessage = 'Nothing to show',
  getRowKey,
  rows,
}: DataTableProps<Row>) {
  return (
    <table>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map(({ header, id }) => <th key={id} scope="col">{header}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && (
          <tr>
            <td colSpan={columns.length}>{emptyMessage}</td>
          </tr>
        )}
        {rows.map(row => (
          <tr key={getRowKey(row)}>
            {columns.map(({ align = 'start', id, render }) => (
              <td key={id} style={{ textAlign: align }}>{render(row)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
