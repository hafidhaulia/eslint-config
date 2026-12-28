// @path src/app/settings/theme-actions.ts
// @why The cookie only stores a display preference that client code may read, not a session.
'use server'

import { cookies } from 'next/headers'
import { z } from 'zod'

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365

const themeSchema = z.enum(['light', 'dark', 'system'])

type ThemeState = { error: string | null }

export async function setTheme(_state: ThemeState, formData: FormData): Promise<ThemeState> {
  const theme = themeSchema.safeParse(formData.get('theme'))

  if (!theme.success) {
    return { error: 'Unknown theme' }
  }

  const cookieStore = await cookies()
  cookieStore.set('theme', theme.data, {
    path: '/',
    maxAge: ONE_YEAR_IN_SECONDS,
    sameSite: 'lax',
  })

  return { error: null }
}
