// @path src/app/api/products/route.ts
// @why A read-only handler that validates its query string.
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

type Product = { id: string, name: string, priceCents: number }

declare const db: {
  product: {
    findMany: (args: {
      where: { category?: string }
      orderBy: { name: 'asc' | 'desc' }
      skip: number
      take: number
    }) => Promise<Product[]>
  }
}

const querySchema = z.object({
  category: z.string().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

export async function GET(request: NextRequest) {
  const query = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams))

  if (!query.success) {
    return NextResponse.json({ error: z.flattenError(query.error) }, { status: 400 })
  }

  const { category, page, pageSize } = query.data
  const products = await db.product.findMany({
    where: { category },
    orderBy: { name: 'asc' },
    skip: (page - 1) * pageSize,
    take: pageSize,
  })

  return NextResponse.json({ products, page, pageSize })
}
