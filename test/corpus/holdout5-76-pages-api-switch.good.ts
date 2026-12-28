// @path src/pages/api/inventory/[sku].ts
// @why Every branch sends exactly one response and returns.
import type { NextApiRequest, NextApiResponse } from 'next'

declare function findStock(sku: string): Promise<{ count: number } | null>

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    res.status(405).end()
    return
  }

  const { sku } = req.query
  if (typeof sku !== 'string') {
    res.status(400).json({ error: 'sku is required' })
    return
  }

  const stock = await findStock(sku)
  if (!stock) {
    res.status(404).json({ error: 'Not found' })
    return
  }

  res.status(200).json(stock)
}
