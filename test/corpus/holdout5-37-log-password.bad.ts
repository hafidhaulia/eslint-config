// @path src/server/routes/signup.ts
// @why The whole request body including the password is written to logs.
import express from 'express'
import { z } from 'zod'

declare function registerUser(email: string, password: string): Promise<string>

const signupSchema = z.object({
  email: z.email(),
  password: z.string().min(12),
})

export const signupRouter = express.Router()

signupRouter.post('/signup', express.json(), async (req, res) => {
  const parsed = signupSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input' })
    return
  }

  console.info('New signup', parsed.data) // BAD

  const id = await registerUser(parsed.data.email, parsed.data.password)
  res.status(201).json({ id })
})
