// @path src/app/api/files/[name]/route.ts
// @why The resolved path must stay inside the upload folder before the file is read.
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'

declare function getSession(): Promise<{ userId: string } | null>

const UPLOAD_DIR = path.resolve(process.cwd(), 'storage', 'uploads')

function resolveUpload(name: string): string | null {
  const filePath = path.resolve(UPLOAD_DIR, name)
  return filePath.startsWith(UPLOAD_DIR + path.sep) ? filePath : null
}

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { name } = await params
  const filePath = resolveUpload(name)
  if (filePath === null) {
    return NextResponse.json({ error: 'Invalid file name' }, { status: 400 })
  }

  const contents = await readFile(filePath)

  return new NextResponse(new Uint8Array(contents), {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'attachment',
    },
  })
}
