// @path src/server/files/read-attachment.ts
// @why The resolved path must stay inside the upload folder. Looks like path traversal.
import { readFile } from 'node:fs/promises'
import path from 'node:path'

const UPLOAD_ROOT = path.resolve('storage/attachments')

export class InvalidPathError extends Error {
  constructor() {
    super('The file path is outside the upload folder')
    this.name = 'InvalidPathError'
  }
}

export function resolveAttachmentPath(relativePath: string): string {
  const resolved = path.resolve(UPLOAD_ROOT, relativePath)
  if (!resolved.startsWith(`${UPLOAD_ROOT}${path.sep}`)) {
    throw new InvalidPathError()
  }
  return resolved
}

export async function readAttachment(relativePath: string) {
  const filePath = resolveAttachmentPath(relativePath)
  const content = await readFile(filePath)
  return { fileName: path.basename(filePath), content }
}
