// @path src/lib/rate-limiter.test.ts
// @why The rejects assertion is awaited and the fake timers are restored. Looks like a missing assertion in an error test.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

function createLimiter(limit: number, windowMs: number) {
  let calls: number[] = []

  return async function run<T>(task: () => Promise<T>): Promise<T> {
    const now = Date.now()
    calls = calls.filter(time => now - time < windowMs)
    if (calls.length >= limit) {
      throw new Error('Rate limit reached')
    }
    calls.push(now)
    return task()
  }
}

describe('createLimiter', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('rejects a call above the limit', async () => {
    const run = createLimiter(1, 1000)
    const task = vi.fn(async () => 'ok')

    await expect(run(task)).resolves.toBe('ok')
    await expect(run(task)).rejects.toThrow('Rate limit reached')
    expect(task).toHaveBeenCalledTimes(1)
  })

  it('allows a new call after the window', async () => {
    const run = createLimiter(1, 1000)
    await run(async () => 'first')

    vi.advanceTimersByTime(1000)

    await expect(run(async () => 'second')).resolves.toBe('second')
  })
})
