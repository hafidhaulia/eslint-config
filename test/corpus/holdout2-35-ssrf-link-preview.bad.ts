// @path src/app/api/link-preview/route.ts
// @why The server fetches any URL the client sends, including internal services and cloud metadata.
import { NextResponse } from 'next/server'
import { z } from 'zod'

declare function getSession(): Promise<{ userId: string } | null>

const bodySchema = z.object({ url: z.url() })
const TITLE_PATTERN = /<title>([^<]{1,200})<\/title>/i

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = bodySchema.safeParse(await request.json())
  if (!body.success) {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 })
  }

  const response = await fetch(body.data.url, { signal: AbortSignal.timeout(5_000) }) // BAD
  if (!response.ok) {
    return NextResponse.json({ error: 'Could not load the page' }, { status: 502 })
  }

  const html = await response.text()
  const title = TITLE_PATTERN.exec(html)?.[1] ?? null

  return NextResponse.json({ title })
}
