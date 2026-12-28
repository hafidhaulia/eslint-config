// @path src/components/team-members.tsx
// @why Client Components cannot be async, so React fails or suspends again on every render.
'use client'

interface Member {
  id: string
  name: string
}

declare function loadMembers(teamId: string): Promise<Member[]>

export async function TeamMembers({ teamId }: { teamId: string }) { // BAD
  const members = await loadMembers(teamId)

  return (
    <ul>
      {members.map(member => <li key={member.id}>{member.name}</li>)}
    </ul>
  )
}
