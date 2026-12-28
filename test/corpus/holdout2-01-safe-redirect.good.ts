// @path src/app/auth/confirm/route.ts
// @why The target is resolved first and used only when it stays on the same origin.
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

declare function confirmEmail(token: string): Promise<boolean>

const FALLBACK_PATH = '/dashboard'

function getSafeRedirect(next: string | null, origin: string): URL {
  const fallback = new URL(FALLBACK_PATH, origin)

  if (next === null || !URL.canParse(next, origin)) {
    return fallback
  }

  const target = new URL(next, origin)
  return target.origin === origin ? target : fallback
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const token = searchParams.get('token')

  if (token === null || !(await confirmEmail(token))) {
    return NextResponse.redirect(new URL('/login?error=invalid_token', origin))
  }

  return NextResponse.redirect(getSafeRedirect(searchParams.get('next'), origin))
}
