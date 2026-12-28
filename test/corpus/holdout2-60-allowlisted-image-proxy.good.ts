// @path src/app/api/image-proxy/route.ts
// @why The server only fetches https URLs from a fixed host list and does not follow redirects.
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

const ALLOWED_HOSTS = new Set(['images.example.com', 'cdn.example.com'])
const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])

function parseImageUrl(value: string | null): URL | null {
  if (value === null || !URL.canParse(value)) {
    return null
  }

  const url = new URL(value)
  return url.protocol === 'https:' && ALLOWED_HOSTS.has(url.host) ? url : null
}

export async function GET(request: NextRequest) {
  const imageUrl = parseImageUrl(request.nextUrl.searchParams.get('url'))
  if (imageUrl === null) {
    return NextResponse.json({ error: 'Invalid image URL' }, { status: 400 })
  }

  const upstream = await fetch(imageUrl, {
    redirect: 'error',
    signal: AbortSignal.timeout(5_000),
  })
  const contentType = upstream.headers.get('content-type') ?? ''
  if (!upstream.ok || !ALLOWED_TYPES.has(contentType)) {
    return NextResponse.json({ error: 'Could not load the image' }, { status: 502 })
  }

  return new NextResponse(upstream.body, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400',
    },
  })
}
