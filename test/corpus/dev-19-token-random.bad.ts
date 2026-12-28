// @path src/lib/token.ts
// @why Math.random is not safe for a token
export function createToken(): string {
  return Math.random().toString(36).slice(2) // BAD
}
