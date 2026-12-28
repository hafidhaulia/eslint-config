// @path src/app/api/customers/search/route.ts
// @why The search term from the URL is put into the SQL text, which allows SQL injection.
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

interface CustomerRow {
  id: string
  name: string
}

declare function getSession(): Promise<{ userId: string } | null>
declare const prisma: {
  $queryRawUnsafe: <T>(query: string, ...values: unknown[]) => Promise<T>
}

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (session === null) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const term = request.nextUrl.searchParams.get('q') ?? ''
  const rows = await prisma.$queryRawUnsafe<CustomerRow[]>(`SELECT id, name FROM customers WHERE name ILIKE '%${term}%' LIMIT 20`) // BAD

  return NextResponse.json(rows)
}
