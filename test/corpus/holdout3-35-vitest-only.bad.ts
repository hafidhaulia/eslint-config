// @path src/lib/money/fees.test.ts
// @why A focused test silently skips every other test in the file.
import { describe, expect, it } from 'vitest'

function feeCents(amountCents: number, basisPoints: number): number {
  return Math.round((amountCents * basisPoints) / 10_000)
}

describe('feeCents', () => {
  it.only('rounds to the nearest cent', () => { // BAD
    expect(feeCents(999, 290)).toBe(29)
  })

  it('returns zero for a zero amount', () => {
    expect(feeCents(0, 290)).toBe(0)
  })

  it('handles a full rate', () => {
    expect(feeCents(500, 10_000)).toBe(500)
  })
})
