// @path src/app/api/webhooks/billing/route.ts
// @why The parsed body stays unknown until a schema validates it.
import { NextResponse } from 'next/server'
import { z } from 'zod'

declare function verifySignature(raw: string, signature: string): boolean
declare function markPaid(invoiceId: string, amount: number): Promise<void>

const eventSchema = z.object({
  type: z.literal('invoice.paid'),
  data: z.object({ invoiceId: z.string(), amount: z.int().nonnegative() }),
})

export async function POST(request: Request) {
  const raw = await request.text()
  const signature = request.headers.get('x-signature') ?? ''

  if (!verifySignature(raw, signature)) {
    return NextResponse.json({ error: 'Bad signature' }, { status: 401 })
  }

  const body: unknown = JSON.parse(raw)
  const event = eventSchema.safeParse(body)

  if (event.success) {
    await markPaid(event.data.data.invoiceId, event.data.data.amount)
  }

  return NextResponse.json({ received: true })
}
