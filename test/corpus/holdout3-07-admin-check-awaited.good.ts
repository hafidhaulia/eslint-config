// @path src/app/api/admin/merchants/[id]/suspend/route.ts
// @why The async permission check is awaited before the admin action.
import { NextResponse } from 'next/server'

declare function getSessionUserId(request: Request): Promise<string | null>
declare function isAdmin(userId: string): Promise<boolean>
declare const db: {
  merchant: { suspend: (id: string, actorId: string) => Promise<void> }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await getSessionUserId(request)
  if (userId === null) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!(await isAdmin(userId))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await params
  await db.merchant.suspend(id, userId)

  return NextResponse.json({ suspended: true })
}
