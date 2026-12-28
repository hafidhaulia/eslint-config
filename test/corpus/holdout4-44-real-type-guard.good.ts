// @path src/lib/files/upload-error.ts
// @why The guard checks each field that it promises. Looks like a type guard that lies.
export interface UploadErrorBody {
  code: 'too_large' | 'bad_type' | 'quota'
  detail: string
}

const messages = {
  too_large: 'The file is too large',
  bad_type: 'This file type is not allowed',
  quota: 'Your storage is full',
} as const satisfies Record<UploadErrorBody['code'], string>

export function isUploadErrorBody(value: unknown): value is UploadErrorBody {
  return typeof value === 'object'
    && value !== null
    && 'code' in value
    && typeof value.code === 'string'
    && Object.hasOwn(messages, value.code)
    && 'detail' in value
    && typeof value.detail === 'string'
}

export async function readUploadError(response: Response): Promise<string> {
  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    return `The upload failed with status ${response.status}`
  }

  const body: unknown = await response.json()
  return isUploadErrorBody(body)
    ? `${messages[body.code]}: ${body.detail}`
    : `The upload failed with status ${response.status}`
}
