// @path src/components/dashboard-skeleton.tsx
// @why Index keys are safe for a static placeholder list that never reorders.
type Props = {
  rows?: number
}

export function DashboardSkeleton({ rows = 4 }: Props) {
  return (
    <section aria-busy="true">
      <h2>Loading metrics</h2>
      <ul>
        {Array.from({ length: rows }, (_, index) => (
          <li key={index} className="h-6 animate-pulse rounded bg-gray-200" />
        ))}
      </ul>
    </section>
  )
}

export function CompactSkeleton() {
  return <DashboardSkeleton rows={2} />
}
