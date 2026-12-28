// @path src/lib/auth/password-reset.ts
// @why Math.random is predictable, so an attacker can work out the password reset token.
type ResetRecord = { userId: string, token: string, expiresAt: Date }

declare const db: {
  user: { findUnique: (args: { where: { email: string } }) => Promise<{ id: string, email: string } | null> }
  passwordReset: { create: (args: { data: ResetRecord }) => Promise<ResetRecord> }
}
declare const mailer: { sendPasswordReset: (to: string, token: string) => Promise<void> }

const TOKEN_TTL_MS = 30 * 60 * 1_000

function generateResetToken(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36) // BAD
}

export async function requestPasswordReset(email: string): Promise<void> {
  const user = await db.user.findUnique({ where: { email } })
  if (!user) {
    return
  }

  const reset = await db.passwordReset.create({
    data: {
      userId: user.id,
      token: generateResetToken(),
      expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
    },
  })

  await mailer.sendPasswordReset(user.email, reset.token)
}
