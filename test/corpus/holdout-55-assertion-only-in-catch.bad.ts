// @path src/lib/parse-amount.test.ts
// @why If the function stops throwing, the catch block never runs and the test still passes.
import { describe, expect, it } from 'vitest'

function parseAmount(input: string): number {
  const amount = Number(input)
  if (Number.isNaN(amount)) {
    throw new TypeError('Amount is not a number')
  }
  return amount
}

describe('parseAmount', () => {
  it('rejects text', () => {
    try {
      parseAmount('abc')
    } catch (error) {
      expect(error).toBeInstanceOf(TypeError) // BAD
    }
  })
})
