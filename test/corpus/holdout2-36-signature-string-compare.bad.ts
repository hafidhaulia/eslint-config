// @path src/app/api/webhooks/payments/route.ts
// @why Comparing the signature with !== takes a variable time, which helps an attacker guess it.
import { createHmac } from 'node:crypto'
import { NextResponse } from 'next/server'
import { z } from 'zod'

declare function markInvoicePaid(invoiceId: string): Promise<void>

const eventSchema = z.object({
  type: z.string(),
  data: z.object({ invoiceId: z.string() }),
})

export async function POST(request: Request) {
  const secret = process.env.PAYMENTS_WEBHOOK_SECRET
  if (!secret) {
    throw new Error('PAYMENTS_WEBHOOK_SECRET is not set')
  }

  const payload = await request.text()
  const signature = request.headers.get('x-signature')
  const expectedSignature = createHmac('sha256', secret).update(payload).digest('hex')

  if (signature !== expectedSignature) { // BAD
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const event = eventSchema.parse(JSON.parse(payload))
  if (event.type === 'invoice.paid') {
    await markInvoicePaid(event.data.invoiceId)
  }

  return NextResponse.json({ received: true })
}
