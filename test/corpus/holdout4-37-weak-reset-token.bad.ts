// @path src/server/auth/password-reset.ts
// @why Math.random can be predicted, so an attacker can guess the password reset token.
import { createHash } from 'node:crypto'

interface ResetTokenStore {
  save(record: { userId: string, tokenHash: string, expiresAt: Date }): Promise<void>
}

interface Mailer {
  send(message: { to: string, subject: string, text: string }): Promise<void>
}

const TOKEN_LIFETIME_MS = 30 * 60 * 1000

export async function sendPasswordReset(
  user: { id: string, email: string },
  store: ResetTokenStore,
  mailer: Mailer,
) {
  const token = Math.random().toString(36).slice(2) // BAD
  const tokenHash = createHash('sha256').update(token).digest('hex')

  await store.save({
    userId: user.id,
    tokenHash,
    expiresAt: new Date(Date.now() + TOKEN_LIFETIME_MS),
  })

  await mailer.send({
    to: user.email,
    subject: 'Reset your password',
    text: `Open https://app.example.com/reset/${token} in the next 30 minutes.`,
  })
}
