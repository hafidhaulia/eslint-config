// @path src/app/api/webhooks/billing/route.ts
// @why The body is typed any, so unchecked data flows into the database call.
import { NextResponse } from 'next/server'

declare function verifySignature(raw: string, signature: string): boolean

declare function markPaid(invoiceId: string, amount: number): Promise<void>

export async function POST(request: Request) {
  const raw = await request.text()
  const signature = request.headers.get('x-signature') ?? ''

  if (!verifySignature(raw, signature)) {
    return NextResponse.json({ error: 'Bad signature' }, { status: 401 })
  }

  const event: any = JSON.parse(raw) // BAD

  if (event.type === 'invoice.paid') {
    await markPaid(event.data.invoiceId, event.data.amount)
  }

  return NextResponse.json({ received: true })
}
