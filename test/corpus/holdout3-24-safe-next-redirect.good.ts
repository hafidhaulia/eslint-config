// @path src/app/api/auth/callback/route.ts
// @why The redirect target is restricted to the same origin before use.
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

declare function exchangeCode(code: string): Promise<string>

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  if (code === null) {
    return NextResponse.json({ error: 'Missing code' }, { status: 400 })
  }

  const token = await exchangeCode(code)

  const next = request.nextUrl.searchParams.get('next') ?? '/dashboard'
  const target = new URL(next, request.nextUrl.origin)
  const safeTarget = target.origin === request.nextUrl.origin
    ? target
    : new URL('/dashboard', request.nextUrl.origin)

  const response = NextResponse.redirect(safeTarget)
  response.cookies.set('session', token, { httpOnly: true, secure: true, sameSite: 'lax' })
  return response
}
