// @path src/app/api/exports/route.ts
// @why A file name such as ../../.env leaves the export folder, so any server file can be downloaded.
import type { NextRequest } from 'next/server'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'

declare function getSession(): Promise<{ userId: string } | null>

const EXPORT_DIR = path.join(process.cwd(), 'storage', 'exports')

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const fileName = request.nextUrl.searchParams.get('file')
  if (!fileName) {
    return NextResponse.json({ error: 'Missing file' }, { status: 400 })
  }

  const contents = await readFile(path.join(EXPORT_DIR, fileName)) // BAD

  return new NextResponse(new Uint8Array(contents), {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="export.csv"',
    },
  })
}
