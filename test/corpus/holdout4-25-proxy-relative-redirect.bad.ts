// @path src/proxy.ts
// @why NextResponse.redirect needs an absolute URL, so a relative path throws and each signed-out request is a 500.
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

const PUBLIC_PATHS = new Set(['/login', '/register', '/forgot-password'])

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (PUBLIC_PATHS.has(pathname)) {
    return NextResponse.next()
  }

  // The pages verify the session. This is only an early redirect.
  if (!request.cookies.has('session')) {
    return NextResponse.redirect('/login') // BAD
  }

  const headers = new Headers(request.headers)
  headers.set('x-pathname', pathname)
  return NextResponse.next({ request: { headers } })
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
