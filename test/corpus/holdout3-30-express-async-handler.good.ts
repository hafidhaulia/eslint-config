// @path src/server/routes/refunds.ts
// @why Express 5 forwards rejected promises from async handlers to the error middleware.
import express from 'express'
import { z } from 'zod'

declare function createRefund(paymentId: string, amountCents: number): Promise<{ id: string }>

const body = z.object({
  paymentId: z.string().min(1),
  amountCents: z.number().int().positive(),
})

export const refundsRouter = express.Router()

refundsRouter.post('/refunds', express.json(), async (req, res) => {
  const parsed = body.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid refund request' })
    return
  }

  const refund = await createRefund(parsed.data.paymentId, parsed.data.amountCents)
  res.status(201).json(refund)
})
