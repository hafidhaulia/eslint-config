// @path src/app/dashboard/error.tsx
// @why The Next.js error file: a Client Component that reports the error once and offers a retry.
'use client'

import { useEffect } from 'react'

interface DashboardErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main role="alert">
      <h2>Something went wrong</h2>
      {error.digest !== undefined && (
        <p>
          Reference:
          {' '}
          <code>{error.digest}</code>
        </p>
      )}
      <button type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  )
}
