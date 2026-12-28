// @path src/lib/money/format.test.ts
// @why Parameterized tests assert through it.each and none is focused or skipped.
import { describe, expect, it } from 'vitest'

function formatCents(cents: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100)
}

describe('formatCents', () => {
  it.each([
    [1200, '$12.00'],
    [5, '$0.05'],
    [-250, '-$2.50'],
  ])('formats %i as %s', (cents, expected) => {
    expect(formatCents(cents)).toBe(expected)
  })
})
