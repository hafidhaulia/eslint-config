// @path src/components/support-link.tsx
// @why The variable has the NEXT_PUBLIC_ prefix, so it is available in the browser. Looks like a server variable in a client component.
'use client'

import { usePathname } from 'next/navigation'
import { useState } from 'react'

const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? 'support@example.com'

export function SupportLink() {
  const pathname = usePathname()
  const [copied, setCopied] = useState(false)
  const subject = encodeURIComponent(`Question about ${pathname}`)

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(supportEmail)
      setCopied(true)
    }
    catch {
      setCopied(false)
    }
  }

  return (
    <p>
      <a href={`mailto:${supportEmail}?subject=${subject}`}>Contact support</a>
      <button type="button" onClick={() => void copyAddress()}>
        {copied ? 'Copied' : 'Copy address'}
      </button>
    </p>
  )
}
