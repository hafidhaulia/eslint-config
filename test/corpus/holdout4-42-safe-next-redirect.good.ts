// @path src/app/login/actions.ts
// @why The target must have the same origin as the app, so a foreign URL falls back to the dashboard. Looks like an open redirect.
'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'

declare function signIn(email: string, password: string): Promise<{ sessionId: string } | null>

const APP_ORIGIN = 'https://app.example.com'
const DEFAULT_TARGET = '/dashboard'

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
  next: z.string().optional(),
})

function toSafePath(target: string | undefined): string {
  if (target === undefined || !URL.canParse(target, APP_ORIGIN)) {
    return DEFAULT_TARGET
  }
  const url = new URL(target, APP_ORIGIN)
  return url.origin === APP_ORIGIN && !url.pathname.startsWith('//')
    ? `${url.pathname}${url.search}`
    : DEFAULT_TARGET
}

export async function login(_previous: { error: string }, formData: FormData): Promise<{ error: string }> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData))
  const session = parsed.success ? await signIn(parsed.data.email, parsed.data.password) : null
  if (!session) {
    return { error: 'The email or the password is not correct' }
  }

  const cookieStore = await cookies()
  cookieStore.set('session', session.sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })

  redirect(toSafePath(parsed.data?.next))
}
