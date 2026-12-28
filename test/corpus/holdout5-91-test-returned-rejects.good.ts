// @path src/lib/api-keys/verify.test.ts
// @why The rejects assertion is returned instead of awaited, which is valid.
import { describe, expect, it, vi } from 'vitest'

async function verifyKey(key: string, onFail: (reason: string) => void) {
  if (!key.startsWith('pk_')) {
    onFail('prefix')
    throw new Error('Invalid API key')
  }
  return { owner: key.slice(3) }
}

describe('verifyKey', () => {
  it('rejects a malformed key', () => {
    return expect(verifyKey('nope', vi.fn())).rejects.toThrow('Invalid API key')
  })

  it('reports why the key failed', async () => {
    const onFail = vi.fn()

    await expect(verifyKey('nope', onFail)).rejects.toThrow()

    expect(onFail).toHaveBeenCalledWith('prefix')
  })
})
