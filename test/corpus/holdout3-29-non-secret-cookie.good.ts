// @path src/app/settings/actions.ts
// @why A theme preference cookie is meant to be readable by client scripts.
'use server'

import { cookies } from 'next/headers'
import { z } from 'zod'

const themeSchema = z.enum(['light', 'dark'])

export async function setTheme(theme: unknown): Promise<void> {
  const value = themeSchema.parse(theme)
  const store = await cookies()

  store.set('theme', value, {
    httpOnly: false,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  })
}
