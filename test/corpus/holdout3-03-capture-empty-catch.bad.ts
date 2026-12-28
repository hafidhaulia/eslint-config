// @path src/lib/payments/finalize-order.ts
// @why The capture error is swallowed, so the order is marked paid even when no money moved.
interface Order {
  id: string
  paymentIntentId: string
}

declare const gateway: {
  capture: (paymentIntentId: string) => Promise<void>
}

declare const db: {
  order: {
    findById: (id: string) => Promise<Order | null>
    setStatus: (id: string, status: 'paid' | 'failed') => Promise<void>
  }
}

export async function finalizeOrder(orderId: string): Promise<void> {
  const order = await db.order.findById(orderId)
  if (order === null) {
    throw new Error('Order not found')
  }

  try {
    await gateway.capture(order.paymentIntentId)
  }
  catch {} // BAD

  await db.order.setStatus(order.id, 'paid')
}
