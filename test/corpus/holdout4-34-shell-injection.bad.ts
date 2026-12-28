// @path src/app/api/thumbnails/route.ts
// @why The file name from the request is part of a shell command, so a client can run any command.
import { exec } from 'node:child_process'
import { promisify } from 'node:util'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const execAsync = promisify(exec)

declare function getSession(): Promise<{ userId: string } | null>

const bodySchema = z.object({
  fileName: z.string().min(1),
  width: z.number().int().min(16).max(2048),
})

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Sign in first' }, { status: 401 })
  }

  const body = bodySchema.safeParse(await request.json())
  if (!body.success) {
    return NextResponse.json({ error: 'The request is not valid' }, { status: 400 })
  }

  const { fileName, width } = body.data
  await execAsync(`convert uploads/${fileName} -resize ${width} thumbnails/${fileName}`) // BAD
  return NextResponse.json({ thumbnail: `/thumbnails/${encodeURIComponent(fileName)}` }, { status: 201 })
}
