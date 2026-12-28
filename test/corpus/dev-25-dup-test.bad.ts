// @path src/a.test.ts
// @why Two tests with the same name
import { expect, it } from 'vitest'

it('adds', () => {
  expect(1 + 1).toBe(2)
})

it('adds', () => { // BAD
  expect(1 + 2).toBe(3)
})
