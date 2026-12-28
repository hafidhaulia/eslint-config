// @path src/app/api/users/route.ts
// @why Checks the session, validates the input and answers with the right status codes.
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

interface User {
  email: string
  id: string
  name: string
}

declare function getSession(): Promise<{ role: 'admin' | 'member' } | null>
declare const db: {
  user: {
    create: (args: { data: Omit<User, 'id'> }) => Promise<User>
    findMany: (args: { skip: number, take: number }) => Promise<User[]>
  }
}

const pageSchema = z.coerce.number().int().min(1).catch(1)
const createUserSchema = z.object({ email: z.email(), name: z.string().trim().min(1).max(100) })

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const page = pageSchema.parse(request.nextUrl.searchParams.get('page'))
  const users = await db.user.findMany({ skip: (page - 1) * 20, take: 20 })
  return NextResponse.json({ page, users })
}

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (session?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body: unknown = await request.json().catch(() => null)
  const parsed = createUserSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: z.flattenError(parsed.error) }, { status: 400 })
  }

  const user = await db.user.create({ data: parsed.data })
  return NextResponse.json(user, { status: 201 })
}
