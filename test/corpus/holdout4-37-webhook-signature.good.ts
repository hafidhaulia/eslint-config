// @path src/app/api/webhooks/payments/route.ts
// @why The route has no session because it checks the signature of the raw body. Looks like an endpoint without auth.
import { createHmac, timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { z } from 'zod'

declare function markOrderPaid(orderId: string, eventId: string): Promise<void>

const eventSchema = z.object({
  id: z.string(),
  type: z.string(),
  data: z.object({ orderId: z.string() }),
})

function isValidSignature(body: string, signature: string, secret: string): boolean {
  const expected = createHmac('sha256', secret).update(body).digest()
  const actual = Buffer.from(signature, 'hex')
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export async function POST(request: Request) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET
  if (secret === undefined || secret === '') {
    throw new Error('PAYMENT_WEBHOOK_SECRET is not set')
  }

  const body = await request.text()
  const signature = request.headers.get('x-signature')
  if (signature === null || !isValidSignature(body, signature, secret)) {
    return NextResponse.json({ error: 'The signature is not valid' }, { status: 401 })
  }

  const event = eventSchema.parse(JSON.parse(body))
  if (event.type === 'payment.succeeded') {
    await markOrderPaid(event.data.orderId, event.id)
  }

  return NextResponse.json({ received: true })
}
