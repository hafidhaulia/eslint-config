// @path src/lib/reports/currencies.ts
// @why The default sort is correct for strings and numbers get an explicit comparator.
export interface Payment {
  currency: string
  amountCents: number
}

export function currenciesOf(payments: Payment[]): string[] {
  const unique = new Set(payments.map(payment => payment.currency))
  return [...unique].sort()
}

export function largestAmounts(payments: Payment[], limit: number): number[] {
  return payments
    .map(payment => payment.amountCents)
    .sort((a, b) => b - a)
    .slice(0, limit)
}

export function totalCents(payments: Payment[]): number {
  return payments.reduce((sum, payment) => sum + payment.amountCents, 0)
}
