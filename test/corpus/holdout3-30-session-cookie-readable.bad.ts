// @path src/app/login/actions.ts
// @why The session cookie is set with httpOnly false, so any script can read the token.
'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'

const schema = z.object({
  email: z.email(),
  password: z.string().min(8),
})

declare function createSession(email: string, password: string): Promise<string | null>

export async function login(formData: FormData) {
  const input = schema.parse(Object.fromEntries(formData))
  const token = await createSession(input.email, input.password)
  if (token === null) {
    redirect('/login?error=1')
  }

  const store = await cookies()
  store.set('session', token, {
    httpOnly: false, // BAD
    secure: true,
    path: '/',
    maxAge: 60 * 60 * 8,
  })
  redirect('/dashboard')
}
