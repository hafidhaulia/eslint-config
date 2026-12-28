// @path src/app/dashboard/error.tsx
// @why A standard App Router error boundary with a client directive and a default export.
'use client'

import { useEffect } from 'react'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div role="alert">
      <h2>Something went wrong</h2>
      {error.digest !== undefined && <p>Reference: {error.digest}</p>}
      <button type="button" onClick={() => reset()}>
        Try again
      </button>
    </div>
  )
}
