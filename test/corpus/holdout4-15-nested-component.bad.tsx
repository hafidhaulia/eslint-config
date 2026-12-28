// @path src/components/admin/user-search.tsx
// @why SearchField is a new component type on each render, so the input remounts and loses focus after each key.
'use client'

import type { ChangeEvent } from 'react'
import { useState } from 'react'

interface User {
  id: string
  email: string
}

export function UserSearch({ users }: { users: User[] }) {
  const [query, setQuery] = useState('')
  const matches = users.filter(user => user.email.includes(query.toLowerCase()))

  const SearchField = () => ( // BAD
    <label>
      Email
      <input
        type="search"
        value={query}
        onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)}
      />
    </label>
  )

  return (
    <section>
      <SearchField />
      <p>{`${matches.length} users`}</p>
      <ul>
        {matches.map(user => <li key={user.id}>{user.email}</li>)}
      </ul>
    </section>
  )
}
