// @path src/components/last-updated.tsx
// @why The clock is read during render, so server HTML and client output differ and hydration fails.
'use client'

export function LastUpdated({ label }: { label: string }) {
  const now = new Date().toLocaleTimeString() // BAD

  return (
    <p>
      {label}
      {': '}
      <time>{now}</time>
    </p>
  )
}
