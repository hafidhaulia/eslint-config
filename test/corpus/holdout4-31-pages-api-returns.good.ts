// @path src/pages/api/rooms/[id]/price.ts
// @why Each early response is followed by a return. Looks like the API route that continues after an error.
import type { NextApiRequest, NextApiResponse } from 'next'
import { z } from 'zod'

declare function quoteRoom(roomId: string, nights: number): Promise<{ totalCents: number } | null>

const querySchema = z.object({
  id: z.string().min(1),
  nights: z.coerce.number().int().min(1).max(30),
})

type PriceResponse = { totalCents: number } | { error: string }

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse<PriceResponse>,
) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    response.status(405).json({ error: 'Method not allowed' })
    return
  }

  const query = querySchema.safeParse(request.query)
  if (!query.success) {
    response.status(400).json({ error: 'Send a room id and 1 to 30 nights' })
    return
  }

  const quote = await quoteRoom(query.data.id, query.data.nights)
  if (!quote) {
    response.status(404).json({ error: 'Room not found' })
    return
  }

  response.setHeader('Cache-Control', 'private, max-age=60')
  response.status(200).json(quote)
}
