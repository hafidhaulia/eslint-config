// @path src/app/workspaces/[id]/page.tsx
// @why Cookies can only be set in a Server Action or a route handler, so this page throws when it renders.
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'

type Workspace = { id: string, name: string, memberCount: number }

declare function getWorkspaceForCurrentUser(id: string): Promise<Workspace | null>

export default async function WorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const workspace = await getWorkspaceForCurrentUser(id)

  if (!workspace) {
    notFound()
  }

  const cookieStore = await cookies()
  cookieStore.set('last-workspace', workspace.id, { path: '/', httpOnly: true, secure: true, sameSite: 'lax' }) // BAD

  return (
    <main>
      <h1>{workspace.name}</h1>
      <p>{`${workspace.memberCount} members`}</p>
    </main>
  )
}
