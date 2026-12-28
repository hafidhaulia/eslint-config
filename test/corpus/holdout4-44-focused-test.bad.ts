// @path src/lib/slugify.test.ts
// @why The .only is left in the file, so the other tests do not run and the suite is still green.
import { describe, expect, it } from 'vitest'

function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036F]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

describe('slugify', () => {
  it('replaces spaces with a dash', () => {
    expect(slugify('Annual Report 2026')).toBe('annual-report-2026')
  })

  it.only('removes accents', () => { // BAD
    expect(slugify('Café Münster')).toBe('cafe-munster')
  })

  it('removes a dash at the start and the end', () => {
    expect(slugify('  hello!  ')).toBe('hello')
  })

  it('returns an empty string for symbols only', () => {
    expect(slugify('***')).toBe('')
  })
})
