// @path src/app/projects/actions.ts
// @why redirect works by throwing, so the catch takes it and the user sees an error after a successful create.
'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'

declare function requireUser(): Promise<{ id: string }>
declare const projects: {
  create(input: { name: string, ownerId: string }): Promise<{ id: string }>
}

const schema = z.object({ name: z.string().trim().min(1).max(80) })

export interface FormState {
  error: string | null
}

export async function createProject(_previous: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser()
  const parsed = schema.safeParse({ name: formData.get('name') })
  if (!parsed.success) {
    return { error: 'Enter a name of 1 to 80 characters' }
  }

  try {
    const project = await projects.create({ name: parsed.data.name, ownerId: user.id })
    redirect(`/projects/${project.id}`) // BAD
  }
  catch (error) {
    console.error('Project create failed', error)
    return { error: 'The project could not be created' }
  }
}
