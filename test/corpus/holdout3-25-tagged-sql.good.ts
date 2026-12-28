// @path src/app/api/customers/search/route.ts
// @why The tagged template query is parameterised even though it looks like interpolation.
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

interface Customer {
  id: string
  email: string
}

declare const prisma: {
  $queryRaw: <T>(query: TemplateStringsArray, ...values: unknown[]) => Promise<T>
}
declare function requireMerchantId(request: NextRequest): Promise<string>

export async function GET(request: NextRequest) {
  const merchantId = await requireMerchantId(request)
  const query = request.nextUrl.searchParams.get('q') ?? ''
  const pattern = `%${query}%`

  const customers = await prisma.$queryRaw<Customer[]>`
    SELECT id, email FROM customers
    WHERE merchant_id = ${merchantId} AND email LIKE ${pattern}
    LIMIT 20
  `

  return NextResponse.json({ customers })
}
