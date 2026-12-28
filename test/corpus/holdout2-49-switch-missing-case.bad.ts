// @path src/lib/payments/payment-status.ts
// @why The disputed status has no case, so a disputed payment is shown with an empty label.
type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'disputed'

type Payment = { id: string, status: PaymentStatus, amountCents: number }

type PaymentRow = { id: string, label: string, amount: string }

export function getStatusLabel(status: PaymentStatus): string {
  let label = ''

  switch (status) { // BAD
    case 'pending':
      label = 'Waiting for payment'
      break
    case 'paid':
      label = 'Paid'
      break
    case 'refunded':
      label = 'Refunded'
      break
  }

  return label
}

export function toPaymentRow(payment: Payment): PaymentRow {
  return {
    id: payment.id,
    label: getStatusLabel(payment.status),
    amount: (payment.amountCents / 100).toFixed(2),
  }
}
