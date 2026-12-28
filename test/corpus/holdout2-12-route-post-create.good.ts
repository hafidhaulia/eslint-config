// @path src/app/api/users/route.ts
// @why A create handler that checks the role, validates the body and returns selected fields.
import { NextResponse } from 'next/server'
import { z } from 'zod'

type Session = { userId: string, role: 'admin' | 'member' }

declare function getSession(): Promise<Session | null>
declare const db: {
  user: {
    create: (args: {
      data: { name: string, email: string }
      select: { id: true, name: true, email: true }
    }) => Promise<{ id: string, name: string, email: string }>
  }
}

const createUserSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email(),
})

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (session.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body: unknown = await request.json().catch(() => null)
  const parsed = createUserSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: z.flattenError(parsed.error) }, { status: 400 })
  }

  const user = await db.user.create({
    data: parsed.data,
    select: { id: true, name: true, email: true },
  })

  return NextResponse.json({ user }, { status: 201 })
}
