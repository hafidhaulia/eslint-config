// @path src/app/dashboard/error.tsx
// @why The error file is a client component that reports the error and offers a reset.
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
    <section role="alert">
      <h2>The dashboard could not be loaded</h2>
      {error.digest !== undefined && <p>{`Reference: ${error.digest}`}</p>}
      <button type="button" onClick={() => reset()}>Try again</button>
    </section>
  )
}
