// @path src/lib/retry.ts
// @why The attempts must run one after the other, so await in the loop is correct. Looks like a slow sequential loop.
import { setTimeout as delay } from 'node:timers/promises'

export interface RetryOptions {
  attempts?: number
  baseDelayMs?: number
  shouldRetry?: (error: unknown) => boolean
}

export async function retry<T>(
  operation: (attempt: number) => Promise<T>,
  { attempts = 3, baseDelayMs = 200, shouldRetry = () => true }: RetryOptions = {},
): Promise<T> {
  let lastError: unknown

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation(attempt)
    }
    catch (error) {
      lastError = error
      if (attempt === attempts || !shouldRetry(error)) {
        break
      }
      await delay(baseDelayMs * 2 ** (attempt - 1))
    }
  }

  throw new Error('The operation failed after all attempts', { cause: lastError })
}
