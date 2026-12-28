// @path src/lib/money/merchant-fee.ts
// @why A fee override of 0 is falsy, so fee-free merchants are charged the default rate.
export interface Merchant {
  id: string
  name: string
  feeBasisPoints?: number
}

const defaultBasisPoints = 290

export function feeForPayment(merchant: Merchant, amountCents: number): number {
  if (!Number.isInteger(amountCents) || amountCents < 0) {
    throw new RangeError('amountCents must be a non-negative integer')
  }

  const basisPoints = merchant.feeBasisPoints || defaultBasisPoints // BAD

  return Math.round((amountCents * basisPoints) / 10_000)
}

export function netForPayment(merchant: Merchant, amountCents: number): number {
  return amountCents - feeForPayment(merchant, amountCents)
}
