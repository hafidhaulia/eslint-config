// @path src/components/support-link.tsx
// @why Only a NEXT_PUBLIC_ variable and NODE_ENV are read in the client component.
'use client'

export function SupportLink({ orderId }: { orderId: string }) {
  const base = process.env.NEXT_PUBLIC_SUPPORT_URL ?? 'https://support.example.com'
  const href = `${base}/new?order=${encodeURIComponent(orderId)}`

  return (
    <div>
      <a href={href} target="_blank" rel="noopener noreferrer">
        Contact support
      </a>
      {process.env.NODE_ENV === 'development' && <code>{href}</code>}
    </div>
  )
}

export function DocsLink() {
  const docsUrl = process.env.NEXT_PUBLIC_DOCS_URL

  if (docsUrl === undefined) {
    return null
  }

  return <a href={docsUrl}>Documentation</a>
}
