// @path src/app/api/subscriptions/cancel/route.ts
// @why A GET handler cancels a subscription, so prefetching or a cross-site link can trigger it.
import { NextResponse, type NextRequest } from 'next/server'

declare function getSession(): Promise<{ accountId: string } | null>

declare const db: {
  subscription: {
    update: (args: {
      where: { accountId: string }
      data: { status: 'cancelled' }
    }) => Promise<void>
  }
}

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await db.subscription.update({ // BAD
    where: { accountId: session.accountId },
    data: { status: 'cancelled' },
  })

  return NextResponse.redirect(new URL('/billing', request.url))
}
