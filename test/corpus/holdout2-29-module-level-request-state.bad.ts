// @path src/app/api/account/route.ts
// @why Requests share the module variable, so one user can receive the account of another user.
import { NextResponse } from 'next/server'

type Session = { userId: string, tenantId: string }
type Account = { id: string, plan: string }

declare function getSession(): Promise<Session | null>
declare const db: {
  account: { findFirst: (args: { where: { tenantId: string } }) => Promise<Account | null> }
  auditLog: { create: (args: { data: { action: string } }) => Promise<void> }
}

let currentSession: Session | null = null

async function loadAccount(): Promise<Account | null> {
  await db.auditLog.create({ data: { action: 'account.read' } })
  return currentSession ? db.account.findFirst({ where: { tenantId: currentSession.tenantId } }) : null
}

export async function GET() {
  currentSession = await getSession() // BAD

  if (!currentSession) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const account = await loadAccount()
  return NextResponse.json({ account })
}
