// @path src/app/auth/callback/route.ts
// @why The next parameter may be an absolute URL, so a login link can send users to a phishing site.
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

declare const auth: {
  exchangeCodeForSession: (code: string) => Promise<{ ok: boolean }>
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code === null) {
    return NextResponse.redirect(new URL('/login?error=missing_code', request.url))
  }

  const result = await auth.exchangeCodeForSession(code)
  if (!result.ok) {
    return NextResponse.redirect(new URL('/login?error=invalid_code', request.url))
  }

  return NextResponse.redirect(new URL(next, request.url)) // BAD
}
