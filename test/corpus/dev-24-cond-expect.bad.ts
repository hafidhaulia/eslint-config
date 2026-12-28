// @path src/a.test.ts
// @why The assertion may never run
import { expect, it } from 'vitest'

it('works', () => {
  const total = Math.max(1, 2)
  if (total > 5) {
    expect(total).toBe(6) // BAD
  }
})
