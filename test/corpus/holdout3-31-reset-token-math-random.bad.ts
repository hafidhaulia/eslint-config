// @path src/lib/auth/password-reset.ts
// @why Math.random is predictable and must not generate password reset tokens.
declare const db: {
  user: { findByEmail: (email: string) => Promise<{ id: string } | null> }
  resetToken: { create: (args: { userId: string, token: string, expiresAt: Date }) => Promise<void> }
}

declare const mailer: {
  sendReset: (email: string, link: string) => Promise<void>
}

const ttlMs = 30 * 60 * 1000

export async function requestPasswordReset(email: string): Promise<void> {
  const user = await db.user.findByEmail(email)
  if (user === null) {
    return
  }

  const token = Math.random().toString(36).slice(2) // BAD
  await db.resetToken.create({
    userId: user.id,
    token,
    expiresAt: new Date(Date.now() + ttlMs),
  })

  await mailer.sendReset(email, `https://app.example.com/reset?token=${token}`)
}
