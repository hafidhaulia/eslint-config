// @path src/app/orders/loading.tsx
// @why The placeholder rows never change order and hold no state, so an index key is correct.
const ROW_COUNT = 8
const COLUMN_WIDTHS = ['w-24', 'w-48', 'w-16'] as const

function SkeletonRow() {
  return (
    <tr>
      {COLUMN_WIDTHS.map(width => (
        <td key={width}>
          <div className={`h-4 animate-pulse rounded bg-muted ${width}`} />
        </td>
      ))}
    </tr>
  )
}

export default function OrdersLoading() {
  return (
    <div role="status" aria-label="Loading orders">
      <table aria-hidden="true">
        <tbody>
          {Array.from({ length: ROW_COUNT }, (_, index) => (
            <SkeletonRow key={index} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
