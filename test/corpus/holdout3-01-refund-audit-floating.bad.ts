// @path src/lib/refunds/create-refund.ts
// @why The audit write is not awaited, so a failure is unhandled and the refund reports success.
interface Refund {
  id: string
  paymentId: string
  amountCents: number
}

declare const db: {
  refund: { create: (args: { data: Omit<Refund, 'id'> }) => Promise<Refund> }
  auditLog: { create: (args: { data: { actorId: string, action: string, targetId: string } }) => Promise<void> }
}

export async function createRefund(actorId: string, paymentId: string, amountCents: number): Promise<Refund> {
  if (!Number.isInteger(amountCents) || amountCents <= 0) {
    throw new Error('Refund amount must be a positive integer')
  }

  const refund = await db.refund.create({
    data: { paymentId, amountCents },
  })

  db.auditLog.create({ data: { actorId, action: 'refund.created', targetId: refund.id } }) // BAD

  return refund
}
