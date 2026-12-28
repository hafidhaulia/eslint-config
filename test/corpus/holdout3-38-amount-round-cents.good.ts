// @path src/lib/money/parse-amount.ts
// @why The parsed float is rounded to whole cents after strict validation.
import { z } from 'zod'

const amountSchema = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/, 'Enter an amount like 19.99')
  .transform(value => Math.round(Number.parseFloat(value) * 100))

export interface Money {
  amountCents: number
  currency: 'USD' | 'EUR'
}

export function parseAmount(input: string, currency: Money['currency']): Money {
  return { amountCents: amountSchema.parse(input), currency }
}

export function formatMoney({ amountCents, currency }: Money): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amountCents / 100)
}
