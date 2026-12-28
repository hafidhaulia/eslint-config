// @path src/lib/money/format.test.ts
// @why A focused test silently skips the rest of the suite.
import { describe, expect, it } from 'vitest'

function formatCents(cents: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100)
}

describe('formatCents', () => {
  it.only('formats whole dollars', () => { // BAD
    expect(formatCents(1200)).toBe('$12.00')
  })

  it('formats cents', () => {
    expect(formatCents(5)).toBe('$0.05')
  })

  it('formats negative amounts', () => {
    expect(formatCents(-250)).toBe('-$2.50')
  })
})
