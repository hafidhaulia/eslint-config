// @path src/lib/orders/cancel-order.ts
// @why The audit write is never awaited, so its failure is an unhandled rejection and the record can be lost.
interface AuditEntry {
  action: string
  actorId: string
  orderId: string
}

interface OrderRepository {
  setStatus: (orderId: string, status: 'cancelled') => Promise<void>
}

declare const orders: OrderRepository
declare function writeAuditEntry(entry: AuditEntry): Promise<void>

export async function cancelOrder(orderId: string, actorId: string): Promise<void> {
  await orders.setStatus(orderId, 'cancelled')
  writeAuditEntry({ action: 'order.cancelled', actorId, orderId }) // BAD
}
