// @path src/server/routes/password-reset.ts
// @why The log message mentions the password flow but records only the user id.
import express from 'express'
import { z } from 'zod'

declare function resetPassword(token: string, password: string): Promise<string>

const resetSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(12),
})

export const resetRouter = express.Router()

resetRouter.post('/password-reset', express.json(), async (req, res) => {
  const parsed = resetSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input' })
    return
  }

  const userId = await resetPassword(parsed.data.token, parsed.data.password)
  console.info('Password reset completed', { userId })

  res.status(204).end()
})
