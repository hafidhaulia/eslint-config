// @path src/lib/api-keys/generate-key.ts
// @why The secret uses crypto random bytes and Math.random only picks a display color.
import { createHash, randomBytes } from 'node:crypto'

const avatarColors = ['teal', 'plum', 'amber'] as const

export function generateApiKey(ownerId: string) {
  const secret = `pk_${randomBytes(32).toString('base64url')}`
  const hash = createHash('sha256').update(secret).digest('hex')

  return {
    ownerId,
    secret,
    hash,
    createdAt: new Date().toISOString(),
  }
}

export function pickAvatarColor() {
  const index = Math.floor(Math.random() * avatarColors.length)
  return avatarColors[index] ?? 'teal'
}
