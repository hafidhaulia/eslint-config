// @path src/lib/money/money.test.ts
// @why ts-expect-error with a reason deliberately tests the runtime guard against wrong types.
import { describe, expect, it } from 'vitest'

function addCents(a: number, b: number): number {
  if (!Number.isInteger(a) || !Number.isInteger(b)) {
    throw new TypeError('Cents must be integers')
  }
  return a + b
}

describe('addCents', () => {
  it('adds integers', () => {
    expect(addCents(10, 20)).toBe(30)
  })

  it('rejects strings from untyped callers', () => {
    // @ts-expect-error -- simulating a JavaScript caller passing a string
    expect(() => addCents('10', 20)).toThrow(TypeError)
  })
})
