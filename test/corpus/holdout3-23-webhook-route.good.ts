// @path src/app/api/webhooks/payments/route.ts
// @why The signature is checked with timingSafeEqual and the payload is validated.
import { createHmac, timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const eventSchema = z.object({
  id: z.string(),
  type: z.enum(['payment.succeeded', 'payment.failed']),
})

declare function enqueue(event: z.infer<typeof eventSchema>): Promise<void>

function isValid(body: string, signature: string, secret: string): boolean {
  const expected = Buffer.from(createHmac('sha256', secret).update(body).digest('hex'))
  const received = Buffer.from(signature)
  return expected.length === received.length && timingSafeEqual(expected, received)
}

export async function POST(request: Request) {
  const secret = process.env.WEBHOOK_SECRET
  if (secret === undefined) {
    throw new Error('WEBHOOK_SECRET is not set')
  }

  const body = await request.text()
  const signature = request.headers.get('x-signature')
  if (signature === null || !isValid(body, signature, secret)) {
    return NextResponse.json({ error: 'Bad signature' }, { status: 401 })
  }

  let json: unknown
  try {
    json = JSON.parse(body)
  }
  catch {
    return NextResponse.json({ error: 'Bad payload' }, { status: 400 })
  }

  const parsed = eventSchema.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Bad payload' }, { status: 400 })
  }

  await enqueue(parsed.data)
  return NextResponse.json({ received: true })
}
