// @path src/components/require-user.tsx
// @why Navigation is a side effect; doing it during render updates the router while React renders and crashes on the server.
'use client'

import type { ReactNode } from 'react'
import { useRouter } from 'next/navigation'

interface RequireUserProps {
  children: ReactNode
  user: { id: string } | null
}

export function RequireUser({ children, user }: RequireUserProps) {
  const router = useRouter()

  if (user === null) {
    router.push('/login') // BAD
    return null
  }

  return <>{children}</>
}
