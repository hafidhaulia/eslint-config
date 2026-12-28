// @path src/lib/webhooks/to-payment-event.ts
// @why The double assertion forces an unrelated type, so a missing amount is only found when it breaks later.
interface ProviderEvent {
  data: Record<string, string>
  type: string
}

interface PaymentEvent {
  amount: number
  paymentId: string
}

export function toPaymentEvent(event: ProviderEvent): PaymentEvent {
  if (event.type !== 'payment.succeeded') {
    throw new Error(`Unexpected event type ${event.type}`)
  }

  return event.data as unknown as PaymentEvent // BAD
}
