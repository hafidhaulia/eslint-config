// @path src/lib/money/parse-amount.ts
// @why Multiplying a parsed float by 100 yields fractional cents such as 1998.9999999999998.
import { z } from 'zod'

const amountSchema = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/, 'Enter an amount like 19.99')

export interface Money {
  amountCents: number
  currency: 'USD' | 'EUR'
}

export function parseAmount(input: string, currency: Money['currency']): Money {
  const value = amountSchema.parse(input)

  return {
    amountCents: Number.parseFloat(value) * 100, // BAD
    currency,
  }
}
