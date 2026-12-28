// @path src/server/bulk-invite.ts
// @why allSettled never rejects, and each failure is reported to the client. Looks like errors that are ignored.
import express from 'express'
import { z } from 'zod'

declare function sendInvite(email: string, invitedBy: string): Promise<{ inviteId: string }>
declare function getUserId(request: express.Request): Promise<string | null>

const bodySchema = z.object({
  emails: z.array(z.email()).min(1).max(50),
})

export const inviteRouter = express.Router()

inviteRouter.post('/invites/bulk', express.json(), async (request, response) => {
  const userId = await getUserId(request)
  if (userId === null) {
    response.status(401).json({ error: 'Sign in first' })
    return
  }

  const body = bodySchema.safeParse(request.body)
  if (!body.success) {
    response.status(400).json({ error: 'Send 1 to 50 valid email addresses' })
    return
  }

  const { emails } = body.data
  const results = await Promise.allSettled(emails.map(email => sendInvite(email, userId)))
  const failed = emails.filter((_email, index) => results[index]?.status === 'rejected')

  response
    .status(failed.length > 0 ? 207 : 201)
    .json({ sent: emails.length - failed.length, failed })
})
