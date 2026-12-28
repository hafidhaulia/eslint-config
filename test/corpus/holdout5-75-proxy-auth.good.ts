// @path src/proxy.ts
// @why The file exports a function named proxy with a matcher.
import { NextResponse, type NextRequest } from 'next/server'

const publicPaths = new Set(['/login', '/signup'])

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (publicPaths.has(pathname)) {
    return NextResponse.next()
  }

  if (!request.cookies.has('session')) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('from', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
