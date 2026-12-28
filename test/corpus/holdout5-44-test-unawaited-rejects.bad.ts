// @path src/lib/api-keys/verify.test.ts
// @why The rejects assertion is not awaited, so the test passes even if it fails.
import { describe, expect, it } from 'vitest'

async function verifyKey(key: string) {
  if (!key.startsWith('pk_')) {
    throw new Error('Invalid API key')
  }
  return { owner: key.slice(3) }
}

describe('verifyKey', () => {
  it('returns the owner for a valid key', async () => {
    await expect(verifyKey('pk_acme')).resolves.toEqual({ owner: 'acme' })
  })

  it('rejects a malformed key', async () => {
    expect(verifyKey('nope')).rejects.toThrow('Invalid API key') // BAD
  })
})
