// @path src/app/nav.tsx
// @why next/router does not work in the App Router
'use client'

import { useRouter } from 'next/router' // BAD

export function Nav() {
  const router = useRouter()
  return <p>{router.pathname}</p>
}
