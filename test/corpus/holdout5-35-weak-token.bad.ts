// @path src/lib/api-keys/generate-key.ts
// @why Math.random is predictable and must not generate API keys.
export type ApiKey = {
  id: string
  secret: string
  createdAt: string
}

function randomSegment() {
  return Math.random().toString(36).slice(2, 12) // BAD
}

export function generateApiKey(ownerId: string): ApiKey {
  const secret = `pk_${randomSegment()}${randomSegment()}`

  return {
    id: `${ownerId}:${Date.now()}`,
    secret,
    createdAt: new Date().toISOString(),
  }
}
