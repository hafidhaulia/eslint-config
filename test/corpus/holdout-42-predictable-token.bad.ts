// @path src/lib/auth/create-reset-token.ts
// @why Math.random is predictable, so an attacker can guess password reset tokens.
interface StoredResetToken {
  expiresAt: Date
  tokenHash: string
  userId: string
}

declare function hashToken(token: string): string
declare function saveResetToken(resetToken: StoredResetToken): Promise<void>

export async function createResetToken(userId: string): Promise<string> {
  const token = Math.random().toString(36).slice(2) // BAD
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000)
  await saveResetToken({ expiresAt, tokenHash: hashToken(token), userId })

  return token
}
