// @path src/app/api/uploads/route.ts
// @why The stored file name is generated on the server, so the client cannot choose the path.
import { randomUUID } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'

declare function requireUserId(request: Request): Promise<string>

const uploadDir = '/var/data/uploads'
const maxBytes = 5 * 1024 * 1024
const extensions = new Map([
  ['application/pdf', '.pdf'],
  ['image/png', '.png'],
])

export async function POST(request: Request) {
  await requireUserId(request)
  const form = await request.formData()
  const file = form.get('file')

  if (!(file instanceof File) || file.size > maxBytes) {
    return NextResponse.json({ error: 'Invalid file' }, { status: 400 })
  }

  const extension = extensions.get(file.type)
  if (extension === undefined) {
    return NextResponse.json({ error: 'Unsupported type' }, { status: 415 })
  }

  const name = `${randomUUID()}${extension}`
  await writeFile(path.join(uploadDir, name), Buffer.from(await file.arrayBuffer()))

  return NextResponse.json({ name }, { status: 201 })
}
