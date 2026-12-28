// @path src/proxy.ts
// @why Next 16 requires the proxy file to export proxy or a default function, so this auth gate never runs.
import { NextResponse, type NextRequest } from 'next/server'

const publicPaths = ['/login', '/signup']

export function authProxy(request: NextRequest) { // BAD
  const { pathname } = request.nextUrl

  if (publicPaths.includes(pathname)) {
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
