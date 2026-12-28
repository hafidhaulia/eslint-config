// @path src/app/api/public/keys/route.ts
// @why Reflecting any origin with credentials lets any site read the signed-in user's keys.
import { NextResponse, type NextRequest } from 'next/server'

declare function listKeys(sessionId: string): Promise<{ id: string }[]>

export async function GET(request: NextRequest) {
  const sessionId = request.cookies.get('session')?.value
  if (!sessionId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const keys = await listKeys(sessionId)
  const origin = request.headers.get('origin') ?? '*'

  return NextResponse.json(keys, {
    headers: {
      'Access-Control-Allow-Origin': origin, // BAD
      'Access-Control-Allow-Credentials': 'true',
      Vary: 'Origin',
    },
  })
}
