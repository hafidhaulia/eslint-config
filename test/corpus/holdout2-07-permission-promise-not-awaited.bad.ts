// @path src/app/api/orders/[id]/refund/route.ts
// @why The permission check returns a promise, so its negation is always false and everyone may refund.
import { NextResponse } from 'next/server'

type User = { id: string, role: 'agent' | 'manager' }

declare function getCurrentUser(): Promise<User | null>
declare function canRefund(user: User, orderId: string): Promise<boolean>
declare function refundOrder(orderId: string, actorId: string): Promise<{ refundId: string }>

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await getCurrentUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!canRefund(user, id)) { // BAD
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { refundId } = await refundOrder(id, user.id)
  return NextResponse.json({ refundId }, { status: 201 })
}
