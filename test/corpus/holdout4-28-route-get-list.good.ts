// @path src/app/api/files/route.ts
// @why The handler checks the session and validates the search parameters, and it only reads data.
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

interface FileRow {
  id: string
  name: string
  sizeBytes: number
}

declare function getSession(): Promise<{ userId: string } | null>
declare function findFiles(filter: {
  ownerId: string
  search?: string
  offset: number
  limit: number
}): Promise<{ rows: FileRow[], total: number }>

const querySchema = z.object({
  search: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
})

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Sign in first' }, { status: 401 })
  }

  const query = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams))
  if (!query.success) {
    return NextResponse.json({ error: z.flattenError(query.error).fieldErrors }, { status: 400 })
  }

  const { search, page, pageSize } = query.data
  const { rows, total } = await findFiles({
    ownerId: session.userId,
    search,
    offset: (page - 1) * pageSize,
    limit: pageSize,
  })

  return NextResponse.json({ rows, page, pageCount: Math.ceil(total / pageSize) })
}
