// @path src/app/api/subscriptions/[id]/cancel/route.ts
// @why A GET request must not change data, because a link preview or a prefetch can cancel the subscription.
import { NextResponse } from 'next/server'

interface Subscription {
  id: string
  ownerId: string
  status: 'active' | 'cancelled'
}

declare function getSession(): Promise<{ userId: string } | null>
declare const db: {
  subscription: {
    findUnique(args: { where: { id: string } }): Promise<Subscription | null>
    update(args: { where: { id: string }, data: Partial<Subscription> }): Promise<Subscription>
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Sign in first' }, { status: 401 })
  }

  const { id } = await params
  const subscription = await db.subscription.findUnique({ where: { id } })
  if (subscription?.ownerId !== session.userId) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const updated = await db.subscription.update({ where: { id }, data: { status: 'cancelled' } }) // BAD
  return NextResponse.json({ id: updated.id, status: updated.status })
}
