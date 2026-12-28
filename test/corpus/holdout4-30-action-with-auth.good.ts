// @path src/app/settings/profile/actions.ts
// @why The Server Action reads the user from the session, validates the form and updates only the allowed fields.
'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { z } from 'zod'

declare function findUserBySession(sessionId: string): Promise<{ id: string } | null>
declare const db: {
  user: {
    update(args: { where: { id: string }, data: { displayName: string, bio: string } }): Promise<{ id: string }>
  }
}

const profileSchema = z.object({
  displayName: z.string().trim().min(1, 'Enter a name').max(50),
  bio: z.string().trim().max(300, 'Use 300 characters or less'),
})

export interface ProfileState {
  saved: boolean
  errors: Partial<Record<'displayName' | 'bio' | 'form', string[]>>
}

export async function updateProfile(_previous: ProfileState, formData: FormData): Promise<ProfileState> {
  const cookieStore = await cookies()
  const sessionId = cookieStore.get('session')?.value
  const user = sessionId === undefined ? null : await findUserBySession(sessionId)
  if (!user) {
    return { saved: false, errors: { form: ['Your session has ended. Sign in again.'] } }
  }

  const parsed = profileSchema.safeParse({
    displayName: formData.get('displayName'),
    bio: formData.get('bio'),
  })
  if (!parsed.success) {
    return { saved: false, errors: z.flattenError(parsed.error).fieldErrors }
  }

  await db.user.update({ where: { id: user.id }, data: parsed.data })
  revalidatePath('/settings/profile')
  return { saved: true, errors: {} }
}
