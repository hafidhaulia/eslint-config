// @path src/lib/refunds/validate-refund.test.ts
// @why The rejects assertion is not awaited, so the test passes even if nothing rejects.
import { describe, expect, it } from 'vitest'

function validateRefund(amountCents: number, capturedCents: number): Promise<number> {
  if (amountCents > capturedCents) {
    return Promise.reject(new Error('Refund exceeds captured amount'))
  }
  return Promise.resolve(amountCents)
}

describe('validateRefund', () => {
  it('allows a partial refund', async () => {
    await expect(validateRefund(100, 500)).resolves.toBe(100)
  })

  it('rejects a refund above the captured amount', () => {
    expect(validateRefund(600, 500)).rejects.toThrow('exceeds') // BAD
  })
})
