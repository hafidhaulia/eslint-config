// @path src/app/api/tickets/search/route.ts
// @why User input is interpolated into raw SQL.
import { NextResponse, type NextRequest } from 'next/server'

declare function getSession(): Promise<{ teamId: string } | null>

declare const db: {
  query: (sql: string, values?: unknown[]) => Promise<unknown[]>
}

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const term = request.nextUrl.searchParams.get('q') ?? ''

  const rows = await db.query(
    `SELECT id, subject FROM tickets WHERE team_id = $1 AND subject ILIKE '%${term}%'`, // BAD
    [session.teamId],
  )

  return NextResponse.json(rows)
}
