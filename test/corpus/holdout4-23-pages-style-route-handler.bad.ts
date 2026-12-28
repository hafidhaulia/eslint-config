// @path src/app/api/exports/route.ts
// @why A route.ts file needs named exports per method, so this Pages Router default export is never called.
import type { NextApiRequest, NextApiResponse } from 'next'

interface ExportJob {
  id: string
  status: 'queued' | 'done'
  createdAt: string
}

declare function getSession(request: NextApiRequest): Promise<{ userId: string } | null>
declare function listExports(userId: string): Promise<ExportJob[]>

export default async function handler( // BAD
  request: NextApiRequest,
  response: NextApiResponse<ExportJob[] | { error: string }>,
) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    return response.status(405).json({ error: 'Method not allowed' })
  }

  const session = await getSession(request)
  if (!session) {
    return response.status(401).json({ error: 'Sign in first' })
  }

  const jobs = await listExports(session.userId)
  return response.status(200).json(jobs)
}
