// @path src/components/invite-rows.tsx
// @why Index keys on a removable list of uncontrolled inputs move typed values to the wrong row.
'use client'

import { useState } from 'react'

type Invite = { email: string }

export function InviteRows({ initial }: { initial: Invite[] }) {
  const [invites, setInvites] = useState(initial)

  const remove = (position: number) => {
    setInvites((current) => current.filter((_, i) => i !== position))
  }

  return (
    <ul>
      {invites.map((invite, index) => (
        <li key={index}> {/* BAD */}
          <input defaultValue={invite.email} aria-label="Email" />
          <button type="button" onClick={() => remove(index)}>
            Remove
          </button>
        </li>
      ))}
    </ul>
  )
}
