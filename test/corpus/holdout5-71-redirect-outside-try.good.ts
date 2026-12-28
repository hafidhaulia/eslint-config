// @path src/app/onboarding/actions.ts
// @why The action checks the session and calls redirect after the try block.
'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'

declare function getSession(): Promise<{ userId: string } | null>
declare function createWorkspace(userId: string, name: string): Promise<void>

const schema = z.object({ workspace: z.string().min(2).max(40) })

export async function submitWorkspace(formData: FormData) {
  const session = await getSession()
  if (!session) redirect('/login')

  const input = schema.safeParse({ workspace: formData.get('workspace') })
  if (!input.success) return { error: 'Enter a workspace name' }

  try {
    await createWorkspace(session.userId, input.data.workspace)
  } catch (error) {
    console.error('Workspace creation failed', error)
    return { error: 'Could not create the workspace' }
  }

  redirect('/dashboard')
}
