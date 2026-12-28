// @path src/lib/api/upload-avatar.ts
// @why fetch does not reject on 4xx or 5xx, so a refused upload is reported to the user as a success.
export interface UploadState {
  status: 'idle' | 'uploading' | 'done' | 'failed'
  message?: string
}

const MAX_BYTES = 2 * 1024 * 1024

export async function uploadAvatar(
  file: File,
  onChange: (state: UploadState) => void,
): Promise<void> {
  if (file.size > MAX_BYTES) {
    onChange({ status: 'failed', message: 'The image is larger than 2 MB' })
    return
  }

  const body = new FormData()
  body.append('avatar', file)
  onChange({ status: 'uploading' })

  try {
    await fetch('/api/profile/avatar', { method: 'PUT', body }) // BAD
    onChange({ status: 'done' })
  }
  catch {
    onChange({ status: 'failed', message: 'The network is not available' })
  }
}
