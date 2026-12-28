// @path src/app/projects/actions.ts
// @why A Server Action is a public endpoint, and this one deletes any project without checking who calls it.
'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

declare const db: {
  project: { delete: (args: { where: { id: string } }) => Promise<{ id: string }> }
}

type ActionState = { ok: boolean, message: string }

const deleteProjectSchema = z.object({ projectId: z.uuid() })

export async function deleteProject(_state: ActionState, formData: FormData): Promise<ActionState> { // BAD
  const parsed = deleteProjectSchema.safeParse({ projectId: formData.get('projectId') })

  if (!parsed.success) {
    return { ok: false, message: 'Invalid project' }
  }

  await db.project.delete({ where: { id: parsed.data.projectId } })
  revalidatePath('/projects')

  return { ok: true, message: 'Project deleted' }
}
