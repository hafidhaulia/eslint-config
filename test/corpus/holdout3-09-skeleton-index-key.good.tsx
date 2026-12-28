// @path src/components/table-skeleton.tsx
// @why Index keys are safe for static placeholder rows that never reorder.
interface Props {
  rows?: number
  columns: number
}

export function TableSkeleton({ rows = 5, columns }: Props) {
  return (
    <table aria-busy="true" aria-label="Loading">
      <tbody>
        {Array.from({ length: rows }, (_, row) => (
          <tr key={row}>
            {Array.from({ length: columns }, (_, column) => (
              <td key={column}>
                <span className="skeleton" />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
