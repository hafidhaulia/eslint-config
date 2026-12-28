// @path src/lib/payments/to-minor-units.ts
// @why 19.99 * 100 is 1998.9999999999998 and Math.floor makes it 1998, so the customer is charged one cent less.
export interface ChargeRequest {
  amountCents: number
  currency: string
  reference: string
}

interface CheckoutForm {
  amount: string
  currency: string
  orderId: string
}

const AMOUNT_PATTERN = /^\d+(?:\.\d{1,2})?$/

export function buildChargeRequest(form: CheckoutForm): ChargeRequest {
  const amount = form.amount.trim()
  if (!AMOUNT_PATTERN.test(amount)) {
    throw new RangeError(`"${form.amount}" is not a valid amount`)
  }

  const amountCents = Math.floor(Number.parseFloat(amount) * 100) // BAD
  if (amountCents === 0) {
    throw new RangeError('The amount must be more than zero')
  }

  return {
    amountCents,
    currency: form.currency.toUpperCase(),
    reference: `order-${form.orderId}`,
  }
}
