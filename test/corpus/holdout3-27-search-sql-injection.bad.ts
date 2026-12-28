// @path src/app/api/customers/search/route.ts
// @why User input is interpolated into an unsafe raw SQL query.
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

interface Customer {
  id: string
  email: string
}

declare const prisma: {
  $queryRawUnsafe: <T>(query: string, ...values: unknown[]) => Promise<T>
}
declare function requireMerchantId(request: NextRequest): Promise<string>

export async function GET(request: NextRequest) {
  const merchantId = await requireMerchantId(request)
  const query = request.nextUrl.searchParams.get('q') ?? ''

  const customers = await prisma.$queryRawUnsafe<Customer[]>(
    `SELECT id, email FROM customers WHERE merchant_id = $1 AND email LIKE '%${query}%' LIMIT 20`, // BAD
    merchantId,
  )

  return NextResponse.json({ customers })
}
