// @path src/lib/billing/discount.ts
// @why Zero is kept with ?? while || is right for replacing an empty name.
export type Customer = {
  id: string
  name: string
  discountPercent?: number
}

const DEFAULT_DISCOUNT_PERCENT = 10

export function invoiceSummary(customer: Customer, subtotalCents: number) {
  const percent = customer.discountPercent ?? DEFAULT_DISCOUNT_PERCENT
  const discount = Math.round((subtotalCents * percent) / 100)
  const trimmed = customer.name.trim()

  return {
    label: trimmed === '' ? customer.id : trimmed,
    discountCents: discount,
    totalCents: subtotalCents - discount,
  }
}
