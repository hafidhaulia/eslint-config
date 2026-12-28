// @path src/pages/api/inventory/[sku].ts
// @why The method guard does not return, so the handler continues and sends a second response.
import type { NextApiRequest, NextApiResponse } from 'next'

declare function findStock(sku: string): Promise<{ sku: string; count: number } | null>

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'GET') {
    res.status(405).end() // BAD
  }

  const { sku } = req.query
  if (typeof sku !== 'string') {
    return res.status(400).json({ error: 'sku is required' })
  }

  const stock = await findStock(sku)
  if (!stock) {
    return res.status(404).json({ error: 'Not found' })
  }

  return res.status(200).json(stock)
}
