// @path src/app/members/page.tsx
// @why A server component cannot pass an event handler to a button, so the page throws when it renders.
type Member = { id: string, name: string, email: string }

declare function requireUser(): Promise<{ teamId: string }>
declare const db: {
  member: { findMany: (args: { where: { teamId: string } }) => Promise<Member[]> }
}

export default async function MembersPage() {
  const user = await requireUser()
  const members = await db.member.findMany({ where: { teamId: user.teamId } })

  return (
    <main>
      <h1>Members</h1>
      <ul>
        {members.map(member => (
          <li key={member.id}>
            <span>{member.name}</span>
            <button type="button" onClick={() => window.location.assign(`mailto:${member.email}`)}> {/* BAD */}
              Send email
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}
