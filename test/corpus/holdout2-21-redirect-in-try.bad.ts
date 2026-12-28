// @path src/app/teams/new/actions.ts
// @why redirect works by throwing, so the catch block turns every success into an error message.
'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'

declare function requireUser(): Promise<{ id: string }>
declare const db: {
  team: { create: (args: { data: { name: string, ownerId: string } }) => Promise<{ id: string }> }
}
declare const logger: { error: (message: string, context: Record<string, unknown>) => void }

type FormState = { error: string | null }

const createTeamSchema = z.object({ name: z.string().trim().min(2).max(60) })

export async function createTeam(_state: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser()
  const parsed = createTeamSchema.safeParse({ name: formData.get('name') })

  if (!parsed.success) {
    return { error: 'Enter a name between 2 and 60 characters.' }
  }

  try {
    const team = await db.team.create({ data: { name: parsed.data.name, ownerId: user.id } })
    redirect(`/teams/${team.id}`) // BAD
  }
  catch (error) {
    logger.error('Could not create team', { userId: user.id, error })
    return { error: 'Something went wrong. Try again.' }
  }
}
