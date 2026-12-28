// @path src/lib/payments/status.ts
// @why as const and a type guard narrow safely without unsafe casts.
export const paymentStatuses = ['pending', 'succeeded', 'failed', 'refunded'] as const

export type PaymentStatus = (typeof paymentStatuses)[number]

export function isPaymentStatus(value: string): value is PaymentStatus {
  return (paymentStatuses as readonly string[]).includes(value)
}

export const statusLabels = {
  pending: 'Pending',
  succeeded: 'Succeeded',
  failed: 'Failed',
  refunded: 'Refunded',
} satisfies Record<PaymentStatus, string>

export function labelFor(value: string): string {
  return isPaymentStatus(value) ? statusLabels[value] : 'Unknown'
}
