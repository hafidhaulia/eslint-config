// @path src/a.test.ts
// @why A test that always passes
import { expect, it } from 'vitest'

it('works', () => {
  expect(true).toBe(true) // BAD
})
