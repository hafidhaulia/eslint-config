// @path src/app/api/webhooks/payments/route.ts
// @why App Router route handlers need named method exports, so a default export is never called.
import { NextResponse } from 'next/server'
import { z } from 'zod'

const eventSchema = z.object({
  id: z.string(),
  type: z.enum(['payment.succeeded', 'payment.failed']),
})

declare function verifySignature(body: string, signature: string): boolean
declare function enqueue(event: z.infer<typeof eventSchema>): Promise<void>

export default async function handler(request: Request) { // BAD
  const body = await request.text()
  const signature = request.headers.get('x-signature')
  if (signature === null || !verifySignature(body, signature)) {
    return NextResponse.json({ error: 'Bad signature' }, { status: 401 })
  }

  const parsed = eventSchema.safeParse(JSON.parse(body))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Bad payload' }, { status: 400 })
  }

  await enqueue(parsed.data)
  return NextResponse.json({ received: true })
}
