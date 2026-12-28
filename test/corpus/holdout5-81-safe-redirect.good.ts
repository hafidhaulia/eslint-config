// @path src/app/api/auth/callback/route.ts
// @why The redirect target is resolved and checked to stay on the same origin.
import { NextResponse, type NextRequest } from 'next/server'

declare function exchangeCode(code: string): Promise<string>

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  if (!code) {
    return NextResponse.json({ error: 'Missing code' }, { status: 400 })
  }

  const next = request.nextUrl.searchParams.get('next') ?? '/'
  const candidate = new URL(next, request.nextUrl.origin)
  const target =
    candidate.origin === request.nextUrl.origin
      ? candidate
      : new URL('/', request.nextUrl.origin)

  const token = await exchangeCode(code)
  const response = NextResponse.redirect(target)
  response.cookies.set('session', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
  })

  return response
}
