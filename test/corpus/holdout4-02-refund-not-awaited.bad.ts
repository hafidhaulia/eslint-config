// @path src/server/refund-service.ts
// @why The ledger write is not awaited, so a failed entry is an unhandled rejection and the refund still looks complete.
interface Payment {
  id: string
  amountCents: number
  status: 'captured' | 'refunded'
}

interface PaymentRepository {
  findById(id: string): Promise<Payment | null>
  markRefunded(id: string): Promise<Payment>
}

interface Ledger {
  record(entry: { paymentId: string, amountCents: number, kind: 'refund' }): Promise<void>
}

export class RefundService {
  constructor(
    private readonly payments: PaymentRepository,
    private readonly ledger: Ledger,
  ) {}

  async refund(paymentId: string): Promise<Payment> {
    const payment = await this.payments.findById(paymentId)
    if (!payment) {
      throw new Error(`Payment ${paymentId} not found`)
    }
    if (payment.status === 'refunded') {
      return payment
    }

    const updated = await this.payments.markRefunded(payment.id)
    this.ledger.record({ paymentId: payment.id, amountCents: -payment.amountCents, kind: 'refund' }) // BAD
    return updated
  }
}
