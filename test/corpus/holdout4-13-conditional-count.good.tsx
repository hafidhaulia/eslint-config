// @path src/components/admin/review-queue-link.tsx
// @why The left side of && is a boolean, so no 0 is printed. Looks like the rendered zero bug.
import Link from 'next/link'

interface ReviewQueueLinkProps {
  pending: number
  oldestLabel?: string
}

export function ReviewQueueLink({ pending, oldestLabel }: ReviewQueueLinkProps) {
  const hasPending = pending > 0

  return (
    <div className="queue-link">
      <Link href="/admin/reviews">Review queue</Link>
      {hasPending && (
        <span className="badge" aria-label={`${pending} reviews are waiting`}>
          {pending}
        </span>
      )}
      {hasPending && oldestLabel !== undefined && (
        <small>{`Oldest: ${oldestLabel}`}</small>
      )}
      {!hasPending && <small>All done</small>}
    </div>
  )
}
