// @path src/lib/inventory/adjust.test.ts
// @why A described ts-expect-error tests that invalid input is rejected at runtime.
import { describe, expect, it } from 'vitest'

function adjust(onHand: number, delta: number) {
  if (typeof delta !== 'number') {
    throw new TypeError('delta must be a number')
  }
  return onHand + delta
}

describe('adjust', () => {
  it('adds the delta', () => {
    expect(adjust(5, -2)).toBe(3)
  })

  it('rejects a string delta from untyped callers', () => {
    // @ts-expect-error -- exercising the runtime guard with a wrong type
    expect(() => adjust(5, '2')).toThrow(TypeError)
  })
})
