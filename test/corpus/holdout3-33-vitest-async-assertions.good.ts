// @path src/lib/refunds/validate-refund.test.ts
// @why Async assertions are awaited or returned, including a table-driven test.
import { describe, expect, it, vi } from 'vitest'

function validateRefund(amountCents: number, capturedCents: number): Promise<number> {
  if (amountCents > capturedCents) {
    return Promise.reject(new Error('Refund exceeds captured amount'))
  }
  return Promise.resolve(amountCents)
}

describe('validateRefund', () => {
  it.each([1, 100, 500])('allows %i cents', async (amount) => {
    await expect(validateRefund(amount, 500)).resolves.toBe(amount)
  })

  it('rejects too much', () => {
    return expect(validateRefund(600, 500)).rejects.toThrow('exceeds')
  })

  it('reports to the callback', async () => {
    const onDone = vi.fn<(value: number) => void>()

    await validateRefund(5, 10).then(onDone)

    expect(onDone).toHaveBeenCalledWith(5)
  })
})
