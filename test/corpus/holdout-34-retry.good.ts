// @path src/lib/retry.ts
// @why Retries must run one after another, so await inside the loop is correct here.
import { setTimeout as sleep } from 'node:timers/promises'

interface RetryOptions {
  attempts?: number
  baseDelayMs?: number
  shouldRetry?: (error: unknown) => boolean
  signal?: AbortSignal
}

export async function retry<T>(
  operation: (attempt: number) => Promise<T>,
  { attempts = 3, baseDelayMs = 200, shouldRetry = () => true, signal }: RetryOptions = {},
): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    signal?.throwIfAborted()

    try {
      return await operation(attempt)
    } catch (error) {
      if (attempt >= attempts || !shouldRetry(error)) {
        throw error
      }
      const jitter = Math.random() * baseDelayMs
      await sleep(baseDelayMs * 2 ** (attempt - 1) + jitter, undefined, { signal })
    }
  }
}
