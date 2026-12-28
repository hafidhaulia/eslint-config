// @path src/app/api/auth/login/route.ts
// @why The redirect target comes straight from the query string, which allows an open redirect.
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { z } from 'zod'

const credentials = z.object({
  email: z.email(),
  password: z.string().min(1),
})

declare function authenticate(input: z.infer<typeof credentials>): Promise<string | null>

export async function POST(request: NextRequest) {
  const form = await request.formData()
  const parsed = credentials.safeParse(Object.fromEntries(form))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  }

  const token = await authenticate(parsed.data)
  if (token === null) {
    return NextResponse.json({ error: 'Wrong credentials' }, { status: 401 })
  }

  const next = request.nextUrl.searchParams.get('next') ?? '/dashboard'
  const response = NextResponse.redirect(new URL(next, request.url)) // BAD
  response.cookies.set('session', token, { httpOnly: true, secure: true, sameSite: 'lax' })
  return response
}
