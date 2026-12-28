// @path src/app/api/subscriptions/current/route.ts
// @why The GET handler only reads and the POST handler does the mutation after auth.
import { NextResponse } from 'next/server'

declare function getSession(): Promise<{ accountId: string } | null>

declare const db: {
  subscription: {
    find: (accountId: string) => Promise<{ status: string } | null>
    cancel: (accountId: string) => Promise<void>
  }
}

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const subscription = await db.subscription.find(session.accountId)

  return NextResponse.json({ subscription })
}

export async function POST() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await db.subscription.cancel(session.accountId)

  return NextResponse.json({ ok: true })
}
