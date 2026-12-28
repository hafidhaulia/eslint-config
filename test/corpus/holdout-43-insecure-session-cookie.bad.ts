// @path src/app/api/login/route.ts
// @why The session cookie has no httpOnly or secure flag, so any script on the page can steal it.
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { z } from 'zod'

declare function createSession(email: string, password: string): Promise<string | null>

const loginSchema = z.object({ email: z.email(), password: z.string().min(1) })

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json())
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  }

  const sessionToken = await createSession(parsed.data.email, parsed.data.password)
  if (sessionToken === null) {
    return NextResponse.json({ error: 'Wrong email or password' }, { status: 401 })
  }

  const cookieStore = await cookies()
  cookieStore.set('session', sessionToken) // BAD
  return NextResponse.json({ ok: true })
}
