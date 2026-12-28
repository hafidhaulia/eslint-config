// @path src/components/status-link.tsx
// @why Only NEXT_PUBLIC and NODE_ENV variables are read in the client component.
'use client'

type Props = {
  label?: string
}

export function StatusLink({ label = 'Service status' }: Props) {
  const base = process.env.NEXT_PUBLIC_STATUS_URL ?? 'https://status.example.com'

  return (
    <p>
      <a href={base} target="_blank" rel="noreferrer">
        {label}
      </a>
      {process.env.NODE_ENV === 'development' ? <span> (dev)</span> : null}
    </p>
  )
}
