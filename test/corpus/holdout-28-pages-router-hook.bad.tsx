// @path src/app/dashboard/back-button.tsx
// @why The Pages Router hook is not mounted in the App Router, so this component throws at runtime.
'use client'

import { useRouter } from 'next/router' // BAD

export function BackToDashboardButton() {
  const router = useRouter()

  return (
    <button type="button" onClick={() => router.back()}>
      Back to dashboard
    </button>
  )
}
