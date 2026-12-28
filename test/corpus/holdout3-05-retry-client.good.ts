// @path src/lib/api/fetch-with-retry.ts
// @why A retry loop awaits in sequence, checks status and rethrows the last error.
export class HttpError extends Error {
  constructor(readonly status: number) {
    super(`Request failed with status ${String(status)}`)
    this.name = 'HttpError'
  }
}

const sleep = (ms: number) => new Promise<void>((resolve) => {
  setTimeout(resolve, ms)
})

function isRetryable(error: unknown): boolean {
  return !(error instanceof HttpError) || error.status >= 500 || error.status === 429
}

export async function fetchWithRetry(url: string, init: RequestInit = {}, attempts = 3): Promise<Response> {
  let lastError: unknown

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url, init)
      if (!response.ok) {
        throw new HttpError(response.status)
      }
      return response
    }
    catch (error) {
      if (!isRetryable(error)) {
        throw error
      }
      lastError = error
      await sleep(2 ** attempt * 250)
    }
  }

  throw new Error('All retries failed', { cause: lastError })
}
