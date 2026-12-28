// @path src/app/api/uploads/route.ts
// @why The client-chosen file name is joined into a filesystem path, which allows writing outside the upload folder.
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'

declare function requireUserId(request: Request): Promise<string>

const uploadDir = '/var/data/uploads'
const maxBytes = 5 * 1024 * 1024

export async function POST(request: Request) {
  await requireUserId(request)
  const form = await request.formData()
  const file = form.get('file')

  if (!(file instanceof File) || file.size > maxBytes) {
    return NextResponse.json({ error: 'Invalid file' }, { status: 400 })
  }

  const target = path.join(uploadDir, file.name) // BAD
  await writeFile(target, Buffer.from(await file.arrayBuffer()))

  return NextResponse.json({ name: file.name }, { status: 201 })
}
