// @path src/app/projects/actions.ts
// @why A server action is a public endpoint and this one deletes a project without checking who is calling.
'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

declare const db: {
  project: { delete: (args: { where: { id: string } }) => Promise<{ id: string }> }
}

const projectIdSchema = z.uuid()

export async function deleteProject(projectId: string): Promise<void> { // BAD
  const id = projectIdSchema.parse(projectId)
  await db.project.delete({ where: { id } })
  revalidatePath('/projects')
}
