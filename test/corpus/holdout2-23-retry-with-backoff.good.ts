// @path src/lib/http/with-retry.ts
// @why Attempts must run one after another, and Math.random only adds jitter to the delay.
import { setTimeout as delay } from 'node:timers/promises'

type RetryOptions = {
  attempts?: number
  baseDelayMs?: number
  shouldRetry?: (error: unknown) => boolean
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  { attempts = 3, baseDelayMs = 200, shouldRetry = () => true }: RetryOptions = {},
): Promise<T> {
  let lastError: unknown

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await operation()
    }
    catch (error) {
      if (!shouldRetry(error)) {
        throw error
      }
      lastError = error
    }

    if (attempt < attempts - 1) {
      const jitter = Math.random() * baseDelayMs
      await delay(baseDelayMs * 2 ** attempt + jitter)
    }
  }

  throw new Error(`Operation failed after ${attempts} attempts`, { cause: lastError })
}
