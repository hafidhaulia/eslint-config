// @path src/lib/api/backoff.ts
// @why Math.random is fine for retry jitter because it is not security sensitive.
import { randomBytes } from 'node:crypto'

const baseMs = 200
const capMs = 5000
const keyBytes = 16

export function backoffDelay(attempt: number): number {
  const exponential = Math.min(capMs, baseMs * 2 ** attempt)
  return Math.round(exponential / 2 + Math.random() * (exponential / 2))
}

export function newIdempotencyKey(): string {
  return randomBytes(keyBytes).toString('hex')
}

export function retrySchedule(attempts: number): number[] {
  return Array.from({ length: attempts }, (_, attempt) => backoffDelay(attempt))
}
