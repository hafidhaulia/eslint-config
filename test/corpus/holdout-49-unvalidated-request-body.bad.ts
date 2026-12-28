// @path src/app/api/profile/route.ts
// @why The request body is only cast, not validated, so a client can store any value in the profile.
import { NextResponse } from 'next/server'

interface UpdateProfileBody {
  bio: string
  displayName: string
}

declare function getSession(): Promise<{ userId: string } | null>
declare function updateProfile(userId: string, input: UpdateProfileBody): Promise<void>

export async function PATCH(request: Request) {
  const session = await getSession()
  if (session === null) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json() as UpdateProfileBody // BAD
  await updateProfile(session.userId, { bio: body.bio, displayName: body.displayName })

  return NextResponse.json({ ok: true })
}
