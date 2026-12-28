// @path src/app/login/actions.ts
// @why The session cookie has no httpOnly or secure flag, so any script on the page can steal it.
'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'

declare function verifyCredentials(email: string, password: string): Promise<{ id: string } | null>
declare function createSession(userId: string): Promise<{ token: string }>

type LoginState = { error: string | null }

const loginSchema = z.object({ email: z.email(), password: z.string().min(1) })
const ONE_WEEK_IN_SECONDS = 60 * 60 * 24 * 7

export async function login(_state: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { error: 'Enter your email and password.' }
  }

  const user = await verifyCredentials(parsed.data.email, parsed.data.password)
  if (!user) {
    return { error: 'Wrong email or password.' }
  }

  const session = await createSession(user.id)
  const cookieStore = await cookies()
  cookieStore.set('session', session.token, { path: '/', maxAge: ONE_WEEK_IN_SECONDS }) // BAD

  redirect('/dashboard')
}
