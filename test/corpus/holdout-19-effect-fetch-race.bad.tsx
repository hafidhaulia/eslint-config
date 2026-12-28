// @path src/components/user-preview.tsx
// @why There is no abort or ignore flag, so a slow response for an old userId overwrites the current one.
'use client'

import { useEffect, useState } from 'react'
import { z } from 'zod'

const userSchema = z.object({ id: z.string(), name: z.string() })

async function fetchUser(userId: string) {
  const response = await fetch(`/api/users/${encodeURIComponent(userId)}`)
  if (!response.ok) {
    throw new Error(`User request failed with ${response.status}`)
  }
  return userSchema.parse(await response.json())
}

export function UserPreview({ userId }: { userId: string }) {
  const [name, setName] = useState('')

  useEffect(() => {
    fetchUser(userId)
      .then(user => setName(user.name)) // BAD
      .catch((error: unknown) => console.error('Could not load the user', error))
  }, [userId])

  return <p>{name}</p>
}
