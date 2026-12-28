// @path src/pages/api/users/[id].ts
// @why There is no return after the 403 response, so the handler continues and deletes the user anyway.
import type { NextApiRequest, NextApiResponse } from 'next'
import { z } from 'zod'

interface Session {
  userId: string
  role: 'admin' | 'support'
}

declare function getSession(request: NextApiRequest): Promise<Session | null>
declare function deleteUser(id: string): Promise<void>

const querySchema = z.object({ id: z.uuid() })

export default async function handler(request: NextApiRequest, response: NextApiResponse) {
  if (request.method !== 'DELETE') {
    response.setHeader('Allow', 'DELETE')
    response.status(405).end()
    return
  }

  const session = await getSession(request)
  if (session?.role !== 'admin') {
    response.status(403).json({ error: 'Only admins can delete users' }) // BAD
  }

  const query = querySchema.safeParse(request.query)
  if (!query.success) {
    response.status(400).json({ error: 'The user id is not valid' })
    return
  }

  await deleteUser(query.data.id)
  response.status(204).end()
}
