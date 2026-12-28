// @path src/lib/uploads/upload-avatar.test.ts
// @why The rejects assertion is awaited, and the mock has the type of the real function.
import { beforeEach, describe, expect, it, vi } from 'vitest'

type PutObject = (key: string, body: Uint8Array) => Promise<{ url: string }>

const MAX_BYTES = 1_024

const putObject = vi.fn<PutObject>()

async function uploadAvatar(userId: string, body: Uint8Array): Promise<string> {
  if (body.byteLength > MAX_BYTES) {
    throw new RangeError('The image is too large')
  }

  const { url } = await putObject(`avatars/${userId}`, body)
  return url
}

describe('uploadAvatar', () => {
  beforeEach(() => {
    putObject.mockReset()
  })

  it('returns the URL of the stored image', async () => {
    putObject.mockResolvedValue({ url: 'https://cdn.example.com/avatars/user-1' })

    await expect(uploadAvatar('user-1', new Uint8Array(10))).resolves.toBe(
      'https://cdn.example.com/avatars/user-1',
    )
  })

  it('rejects an image that is too large', async () => {
    await expect(uploadAvatar('user-1', new Uint8Array(MAX_BYTES + 1))).rejects.toThrow(RangeError)

    expect(putObject).not.toHaveBeenCalled()
  })
})
