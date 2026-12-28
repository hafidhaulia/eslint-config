// @path src/lib/notifications/with-retry.ts
// @why A retry loop swallows errors only until the final attempt, then rethrows.
type RetryOptions = {
  attempts: number
  baseDelayMs: number
}

export async function withRetry<T>(
  task: () => Promise<T>,
  { attempts, baseDelayMs }: RetryOptions,
): Promise<T> {
  let lastError: unknown

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await task()
    } catch (error) {
      lastError = error
      const delay = baseDelayMs * 2 ** attempt + Math.random() * 100
      await new Promise<void>((resolve) => {
        setTimeout(resolve, delay)
      })
    }
  }

  throw new Error(`Failed after ${attempts} attempts`, { cause: lastError })
}
