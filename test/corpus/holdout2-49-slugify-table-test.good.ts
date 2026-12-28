// @path src/lib/slugify.test.ts
// @why A table test with it.each, where every case has an assertion.
import { describe, expect, it } from 'vitest'

function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036F]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

describe('slugify', () => {
  it.each([
    { input: 'Hello World', expected: 'hello-world' },
    { input: '  Crème brûlée  ', expected: 'creme-brulee' },
    { input: 'Rock & Roll!', expected: 'rock-roll' },
    { input: '2026/03/01', expected: '2026-03-01' },
  ])('turns "$input" into "$expected"', ({ input, expected }) => {
    expect(slugify(input)).toBe(expected)
  })

  it('returns an empty string when no letter or digit is left', () => {
    expect(slugify('***')).toBe('')
  })
})
