// @path src/app/api/webhooks/shipping/route.ts
// @why The handler needs no session, because it checks a signature in constant time.
import { createHmac, timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { z } from 'zod'

declare function markDelivered(trackingNumber: string): Promise<void>

const eventSchema = z.object({
  type: z.enum(['shipment.created', 'shipment.delivered']),
  trackingNumber: z.string().min(1),
})

function isValidSignature(payload: string, signature: string, secret: string): boolean {
  const expected = createHmac('sha256', secret).update(payload).digest()
  const received = Buffer.from(signature, 'hex')
  return received.length === expected.length && timingSafeEqual(received, expected)
}

export async function POST(request: Request) {
  const secret = process.env.SHIPPING_WEBHOOK_SECRET
  if (!secret) {
    throw new Error('SHIPPING_WEBHOOK_SECRET is not set')
  }

  const payload = await request.text()
  const signature = request.headers.get('x-shipping-signature') ?? ''
  if (!isValidSignature(payload, signature, secret)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const event = eventSchema.parse(JSON.parse(payload))
  if (event.type === 'shipment.delivered') {
    await markDelivered(event.trackingNumber)
  }

  return NextResponse.json({ received: true })
}
