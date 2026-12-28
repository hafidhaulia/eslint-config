// @path src/app/api/cart/clear/route.ts
// @why A GET handler deletes data, so a prefetch, a crawler or an image tag on another site can empty the cart.
import { NextResponse } from 'next/server'

declare function getSession(): Promise<{ userId: string } | null>
declare const db: {
  cartItem: { deleteMany: (args: { where: { userId: string } }) => Promise<{ count: number }> }
}

export async function GET() {
  const session = await getSession()
  if (session === null) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { count } = await db.cartItem.deleteMany({ where: { userId: session.userId } }) // BAD
  return NextResponse.json({ removed: count })
}
