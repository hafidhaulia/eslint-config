// @path src/lib/slugify.test.ts
// @why The leftover .only skips every other test in the file, so the suite is green without running them.
import { describe, expect, it } from 'vitest'

function slugify(title: string): string {
  return title.trim().toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')
}

describe('slugify', () => {
  it('lowercases the title', () => {
    expect(slugify('Hello')).toBe('hello')
  })

  it.only('replaces spaces with dashes', () => { // BAD
    expect(slugify('hello big world')).toBe('hello-big-world')
  })
})
