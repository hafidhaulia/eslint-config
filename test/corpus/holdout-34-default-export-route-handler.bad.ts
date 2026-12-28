// @path src/app/api/health/route.ts
// @why Route handlers must export functions named after HTTP methods, so this Pages Router handler never answers.
import type { NextApiRequest, NextApiResponse } from 'next'

declare function pingDatabase(): Promise<number>

export default async function handler(_request: NextApiRequest, response: NextApiResponse) { // BAD
  const latency = await pingDatabase()
  response.status(200).json({ latency, status: 'ok' })
}
