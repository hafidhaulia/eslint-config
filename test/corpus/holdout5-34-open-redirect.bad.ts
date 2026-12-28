// @path src/app/api/auth/callback/route.ts
// @why The next query parameter is used as a redirect target without validation.
import { NextResponse, type NextRequest } from 'next/server'

declare function exchangeCode(code: string): Promise<string>

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  const next = request.nextUrl.searchParams.get('next') ?? '/'

  if (!code) {
    return NextResponse.json({ error: 'Missing code' }, { status: 400 })
  }

  const token = await exchangeCode(code)
  const response = NextResponse.redirect(new URL(next, request.url)) // BAD
  response.cookies.set('session', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
  })

  return response
}
