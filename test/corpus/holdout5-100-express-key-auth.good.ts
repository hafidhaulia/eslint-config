// @path src/server/routes/usage.ts
// @why API key middleware compares hashes in constant time and passes control correctly.
import { createHash, timingSafeEqual } from 'node:crypto'
import express, { type NextFunction, type Request, type Response } from 'express'

declare function readUsage(): Promise<{ requests: number }>

function sha256(value: string) {
  return createHash('sha256').update(value).digest()
}

function requireApiKey(req: Request, res: Response, next: NextFunction) {
  const expected = process.env.USAGE_API_KEY
  const provided = req.get('x-api-key')

  if (!expected || !provided) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }

  if (!timingSafeEqual(sha256(provided), sha256(expected))) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }

  next()
}

export const usageRouter = express.Router()

usageRouter.get('/usage', requireApiKey, async (_req, res) => {
  res.json(await readUsage())
})
