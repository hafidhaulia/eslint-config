// @path src/app/auth/callback/route.ts
// @why The next parameter is used as the redirect target, so a login link can send users to another site.
import { cookies } from 'next/headers'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

declare function exchangeCode(code: string, state: string): Promise<{ sessionId: string } | null>

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code === null || state === null) {
    return NextResponse.redirect(new URL('/login?error=missing-code', request.url))
  }

  const session = await exchangeCode(code, state)
  if (!session) {
    return NextResponse.redirect(new URL('/login?error=denied', request.url))
  }

  const cookieStore = await cookies()
  cookieStore.set('session', session.sessionId, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
  })

  return NextResponse.redirect(new URL(next, request.url)) // BAD
}
