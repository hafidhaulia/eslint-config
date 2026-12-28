// @path src/app/auth/callback/route.ts
// @why The redirect target comes straight from the query string, so an attacker can send users to a phishing site.
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

declare function finishSignIn(code: string): Promise<void>

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  if (code === null) {
    return NextResponse.json({ error: 'Missing code' }, { status: 400 })
  }

  await finishSignIn(code)

  const next = request.nextUrl.searchParams.get('next') ?? '/'
  return NextResponse.redirect(new URL(next, request.url)) // BAD
}
