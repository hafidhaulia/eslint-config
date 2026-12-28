// @path src/server/auth/session-token.ts
// @why If the variable is missing in production, tokens are signed with a public string and anyone can forge a session.
import { createHmac, timingSafeEqual } from 'node:crypto'

const SESSION_SECRET = process.env.SESSION_SECRET ?? 'change-me-in-production' // BAD

function sign(payload: string): Buffer {
  return createHmac('sha256', SESSION_SECRET).update(payload).digest()
}

export function createSessionToken(userId: string, expiresAt: number): string {
  const payload = Buffer.from(`${userId}:${expiresAt}`).toString('base64url')
  return `${payload}.${sign(payload).toString('base64url')}`
}

export function readSessionToken(token: string, now: number): string | null {
  const [payload, signature] = token.split('.')
  if (payload === undefined || signature === undefined) {
    return null
  }

  const actual = Buffer.from(signature, 'base64url')
  const expected = sign(payload)
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return null
  }

  const [userId, expiresAt] = Buffer.from(payload, 'base64url').toString('utf8').split(':')
  return userId !== undefined && Number(expiresAt) > now ? userId : null
}
