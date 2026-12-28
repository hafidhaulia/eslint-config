// @path src/lib/webhooks/handle-event.ts
// @why A double cast forces unvalidated webhook JSON into the event type instead of checking it.
export interface PaymentEvent {
  id: string
  type: 'payment.succeeded' | 'payment.failed'
  data: { orderId: string, amountCents: number }
}

declare const orders: {
  markPaid: (orderId: string, amountCents: number) => Promise<void>
  markFailed: (orderId: string) => Promise<void>
}

export async function handleEvent(rawBody: string): Promise<void> {
  const payload: unknown = JSON.parse(rawBody)
  const event = payload as unknown as PaymentEvent // BAD

  switch (event.type) {
    case 'payment.succeeded':
      await orders.markPaid(event.data.orderId, event.data.amountCents)
      break
    case 'payment.failed':
      await orders.markFailed(event.data.orderId)
      break
  }
}
