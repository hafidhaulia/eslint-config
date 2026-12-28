// @path src/app/api/public/keys/route.ts
// @why The origin is echoed only when it is on an allow list.
import { NextResponse, type NextRequest } from 'next/server'

declare function listKeys(sessionId: string): Promise<{ id: string }[]>

const allowedOrigins = new Set([
  'https://app.example.com',
  'https://admin.example.com',
])

export async function GET(request: NextRequest) {
  const sessionId = request.cookies.get('session')?.value
  if (!sessionId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const response = NextResponse.json(await listKeys(sessionId))
  const origin = request.headers.get('origin')

  if (origin && allowedOrigins.has(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin)
    response.headers.set('Access-Control-Allow-Credentials', 'true')
    response.headers.set('Vary', 'Origin')
  }

  return response
}
