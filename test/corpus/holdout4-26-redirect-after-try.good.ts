// @path src/app/teams/actions.ts
// @why redirect is called after the try block, so the catch cannot take it. Looks like redirect inside try.
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

declare function requireUser(): Promise<{ id: string }>
declare const teams: {
  create(input: { name: string, ownerId: string }): Promise<{ id: string }>
}

const schema = z.object({ name: z.string().trim().min(2).max(60) })

export interface CreateTeamState {
  error: string | null
}

export async function createTeam(_previous: CreateTeamState, formData: FormData): Promise<CreateTeamState> {
  const user = await requireUser()
  const parsed = schema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { error: 'Enter a name of 2 to 60 characters' }
  }

  let teamId: string
  try {
    const team = await teams.create({ name: parsed.data.name, ownerId: user.id })
    teamId = team.id
  }
  catch (error) {
    console.error('Team create failed', error)
    return { error: 'The team could not be created. Try again.' }
  }

  revalidatePath('/teams')
  redirect(`/teams/${teamId}`)
}
