// @path src/app/api/admin/customers/route.ts
// @why The search text goes straight into the SQL string, which allows SQL injection.
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

type CustomerRow = { id: string, name: string, email: string }

declare function requireAdmin(): Promise<{ id: string }>
declare const prisma: {
  $queryRawUnsafe: <T>(query: string, ...values: unknown[]) => Promise<T>
}

const PAGE_SIZE = 25

export async function GET(request: NextRequest) {
  await requireAdmin()

  const search = request.nextUrl.searchParams.get('q')?.trim() ?? ''
  if (search.length < 2) {
    return NextResponse.json({ customers: [] })
  }

  const customers = await prisma.$queryRawUnsafe<CustomerRow[]>(
    `SELECT id, name, email FROM customers WHERE name ILIKE '%${search}%' LIMIT ${PAGE_SIZE}`, // BAD
  )

  return NextResponse.json({ customers })
}
