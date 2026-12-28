// @path src/app/api/notifications/clear/route.ts
// @why A GET request deletes data, so a link prefetch or an image tag on another site can trigger it.
import { NextResponse } from 'next/server'

declare function getSession(): Promise<{ userId: string } | null>
declare const db: {
  notification: {
    deleteMany: (args: { where: { userId: string } }) => Promise<{ count: number }>
  }
}

export async function GET() {
  const session = await getSession()

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { count } = await db.notification.deleteMany({ where: { userId: session.userId } }) // BAD

  return NextResponse.json({ cleared: count })
}
