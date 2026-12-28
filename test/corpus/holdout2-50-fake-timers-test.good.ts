// @path src/lib/session/session-timeout.test.ts
// @why Fake timers are set before each test and restored after it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

function createSessionTimeout(onExpire: () => void, timeoutMs: number) {
  let timer = setTimeout(onExpire, timeoutMs)

  return {
    touch() {
      clearTimeout(timer)
      timer = setTimeout(onExpire, timeoutMs)
    },
    stop() {
      clearTimeout(timer)
    },
  }
}

describe('createSessionTimeout', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('expires after the timeout', () => {
    const onExpire = vi.fn()
    createSessionTimeout(onExpire, 1_000)

    vi.advanceTimersByTime(1_000)

    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  it('starts again after activity', () => {
    const onExpire = vi.fn()
    const session = createSessionTimeout(onExpire, 1_000)

    vi.advanceTimersByTime(900)
    session.touch()
    vi.advanceTimersByTime(900)

    expect(onExpire).not.toHaveBeenCalled()
  })
})
