// @path src/app/onboarding/actions.ts
// @why redirect throws inside try, so the catch swallows the navigation and returns an error.
'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'

declare function getSession(): Promise<{ userId: string } | null>

const schema = z.object({ workspace: z.string().min(2).max(40) })

async function createWorkspace(name: string) {
  const res = await fetch('https://api.example.com/workspaces', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (!res.ok) throw new Error('Workspace creation failed')
}

export async function submitWorkspace(formData: FormData) {
  if (!(await getSession())) redirect('/login')

  const input = schema.parse({ workspace: formData.get('workspace') })

  try {
    await createWorkspace(input.workspace)
    redirect('/dashboard') // BAD
  } catch (error) {
    console.error(error)
    return { error: 'Could not create the workspace' }
  }
}
