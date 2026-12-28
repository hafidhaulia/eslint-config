// @path src/components/profile/profile-panel.tsx
// @why useMemo runs only once the profile exists, so React throws when the number of hooks changes.
'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

type Profile = { id: string, name: string, permissions: { scope: string, action: string }[] }

declare function fetchProfile(userId: string): Promise<Profile>

export function ProfilePanel({ userId }: { userId: string }) {
  const { data: profile, isPending, error } = useQuery({
    queryKey: ['profile', userId],
    queryFn: () => fetchProfile(userId),
  })

  if (isPending) {
    return <p>Loading profile…</p>
  }

  if (error) {
    return <p role="alert">Could not load the profile.</p>
  }

  const scopes = useMemo( // BAD
    () => [...new Set(profile.permissions.map(permission => permission.scope))],
    [profile.permissions],
  )

  return (
    <section>
      <h2>{profile.name}</h2>
      <ul>
        {scopes.map(scope => <li key={scope}>{scope}</li>)}
      </ul>
    </section>
  )
}
