// @path src/app/api/webhooks/billing/route.ts
// @why Verifies the signature over the raw body in constant time before it parses the event.
import { createHmac, timingSafeEqual } from 'node:crypto'
import { z } from 'zod'

declare function activateSubscription(customerId: string): Promise<void>
declare function cancelSubscription(customerId: string): Promise<void>

const eventSchema = z.discriminatedUnion('type', [
  z.object({ customerId: z.string(), type: z.literal('subscription.created') }),
  z.object({ customerId: z.string(), type: z.literal('subscription.deleted') }),
])

function isValidSignature(payload: string, signature: string, secret: string): boolean {
  const expected = createHmac('sha256', secret).update(payload).digest()
  const received = Buffer.from(signature, 'hex')

  return received.length === expected.length && timingSafeEqual(received, expected)
}

export async function POST(request: Request) {
  const secret = process.env.BILLING_WEBHOOK_SECRET
  if (!secret) {
    throw new Error('BILLING_WEBHOOK_SECRET is not set')
  }

  const payload = await request.text()
  const signature = request.headers.get('x-signature')
  if (!signature || !isValidSignature(payload, signature, secret)) {
    return new Response('Invalid signature', { status: 401 })
  }

  const { data: event, success } = eventSchema.safeParse(JSON.parse(payload))
  if (!success) {
    return new Response('Unsupported event', { status: 400 })
  }

  switch (event.type) {
    case 'subscription.created':
      await activateSubscription(event.customerId)
      break
    case 'subscription.deleted':
      await cancelSubscription(event.customerId)
      break
  }

  return new Response(null, { status: 204 })
}
