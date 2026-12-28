// @path src/app/account/page.tsx
// @why A form action is a Server Action, so a server component may pass it without a client component.
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

type Session = { id: string, user: { name: string, email: string } }

declare function getSession(): Promise<Session | null>
declare function revokeSession(sessionId: string): Promise<void>

async function signOut() {
  'use server'

  const session = await getSession()
  if (session) {
    await revokeSession(session.id)
  }

  const cookieStore = await cookies()
  cookieStore.delete('session')
  redirect('/login')
}

export default async function AccountPage() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  return (
    <main>
      <h1>Account</h1>
      <p>{session.user.name}</p>
      <p>{session.user.email}</p>
      <form action={signOut}>
        <button type="submit">Sign out</button>
      </form>
    </main>
  )
}
