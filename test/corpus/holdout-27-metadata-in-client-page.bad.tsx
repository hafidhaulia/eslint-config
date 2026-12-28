// @path src/app/pricing/page.tsx
// @why metadata can only be exported from a Server Component, so this page fails to build.
'use client'

import type { Metadata } from 'next'
import { useState } from 'react'

export const metadata: Metadata = { title: 'Pricing' } // BAD

export default function PricingPage() {
  const [yearly, setYearly] = useState(false)

  return (
    <main>
      <h1>Pricing</h1>
      <button type="button" aria-pressed={yearly} onClick={() => setYearly(value => !value)}>
        Bill yearly
      </button>
      <p>{yearly ? '$100 per year' : '$10 per month'}</p>
    </main>
  )
}
