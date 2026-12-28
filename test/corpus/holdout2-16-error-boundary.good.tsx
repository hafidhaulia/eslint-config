// @path src/app/dashboard/error.tsx
// @why The error boundary is a client component and reports the error in an effect.
'use client'

import { useEffect } from 'react'

declare function reportError(error: Error, context: { digest?: string }): void

type DashboardErrorProps = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  useEffect(() => {
    reportError(error, { digest: error.digest })
  }, [error])

  return (
    <main role="alert">
      <h1>Something went wrong</h1>
      <p>We could not load your dashboard.</p>
      <button type="button" onClick={reset}>
        Try again
      </button>
    </main>
  )
}
