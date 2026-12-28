// @path src/app/api/tickets/search/route.ts
// @why The template only inserts generated placeholders and values are bound separately.
import { NextResponse, type NextRequest } from 'next/server'

declare function getSession(): Promise<{ teamId: string } | null>

declare const db: {
  query: (sql: string, values: unknown[]) => Promise<unknown[]>
}

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const statuses = request.nextUrl.searchParams.getAll('status').slice(0, 5)
  if (statuses.length === 0) {
    return NextResponse.json([])
  }

  const placeholders = statuses.map((_, index) => `$${index + 2}`).join(', ')

  const rows = await db.query(
    `SELECT id, subject FROM tickets WHERE team_id = $1 AND status IN (${placeholders})`,
    [session.teamId, ...statuses],
  )

  return NextResponse.json(rows)
}
