// @path src/lib/money/merchant-fee.ts
// @why ?? keeps a zero override, while || on an empty display name is intended.
export interface Merchant {
  id: string
  name: string
  feeBasisPoints?: number
}

const defaultBasisPoints = 290

export function feeForPayment(merchant: Merchant, amountCents: number): number {
  const basisPoints = merchant.feeBasisPoints ?? defaultBasisPoints
  return Math.round((amountCents * basisPoints) / 10_000)
}

export function displayName(merchant: Merchant): string {
  const trimmed = merchant.name.trim()
  return trimmed === '' ? merchant.id : trimmed
}

export function netForPayment(merchant: Merchant, amountCents: number): number {
  return amountCents - feeForPayment(merchant, amountCents)
}
