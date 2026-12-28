// @path src/lib/payments/capture-payment.ts
// @why The ledger write is not awaited, so the payment is reported as captured even if the entry is lost.
type Payment = { id: string, accountId: string, amountCents: number, status: 'authorized' | 'captured' }

declare const gateway: {
  capture: (paymentId: string, amountCents: number) => Promise<{ reference: string }>
}
declare const payments: {
  findById: (id: string) => Promise<Payment | null>
  markCaptured: (id: string, reference: string) => Promise<Payment>
}
declare const ledger: {
  record: (entry: { accountId: string, paymentId: string, amountCents: number }) => Promise<void>
}

export async function capturePayment(paymentId: string): Promise<Payment> {
  const payment = await payments.findById(paymentId)
  if (!payment) {
    throw new Error(`Payment ${paymentId} not found`)
  }
  if (payment.status === 'captured') {
    return payment
  }

  const { reference } = await gateway.capture(payment.id, payment.amountCents)
  const captured = await payments.markCaptured(payment.id, reference)

  ledger.record({ // BAD
    accountId: payment.accountId,
    paymentId: payment.id,
    amountCents: payment.amountCents,
  })

  return captured
}
