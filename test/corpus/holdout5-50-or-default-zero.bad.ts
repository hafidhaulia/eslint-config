// @path src/lib/billing/discount.ts
// @why Using || replaces a deliberate 0 percent discount with the default.
export type Customer = {
  id: string
  discountPercent?: number
}

const DEFAULT_DISCOUNT_PERCENT = 10

export function formatDollars(cents: number) {
  return `$${(cents / 100).toFixed(2)}`
}

export function invoiceTotal(customer: Customer, subtotalCents: number) {
  const percent = customer.discountPercent || DEFAULT_DISCOUNT_PERCENT // BAD
  const discount = Math.round((subtotalCents * percent) / 100)

  return {
    customerId: customer.id,
    discountCents: discount,
    totalCents: subtotalCents - discount,
  }
}
