// @path src/app/api/exports/route.ts
// @why The file name from the query is joined to a folder unchecked, so ../ reads any file on the server.
import type { NextRequest } from 'next/server'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { NextResponse } from 'next/server'

declare function getSession(): Promise<{ userId: string } | null>

export async function GET(request: NextRequest) {
  const session = await getSession()
  if (session === null) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const fileName = request.nextUrl.searchParams.get('file')
  if (fileName === null) {
    return NextResponse.json({ error: 'Missing file' }, { status: 400 })
  }

  const content = await readFile(path.join(process.cwd(), 'exports', fileName), 'utf8') // BAD
  return new NextResponse(content, { headers: { 'content-type': 'text/csv' } })
}
