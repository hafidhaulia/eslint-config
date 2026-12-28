// @path src/lib/debounce.test.ts
// @why Uses fake timers, a table test and a mock without leaking state between tests.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

function debounce<Args extends unknown[]>(callback: (...args: Args) => void, delay: number) {
  let timer: ReturnType<typeof setTimeout> | undefined

  return (...args: Args) => {
    clearTimeout(timer)
    timer = setTimeout(() => callback(...args), delay)
  }
}

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('calls the callback once with the last arguments', () => {
    const callback = vi.fn()
    const debounced = debounce(callback, 200)

    debounced('a')
    debounced('b')
    vi.advanceTimersByTime(200)

    expect(callback).toHaveBeenCalledTimes(1)
    expect(callback).toHaveBeenCalledWith('b')
  })

  it.each([
    { calls: 0, elapsed: 199 },
    { calls: 1, elapsed: 200 },
  ])('has $calls calls after $elapsed ms', ({ calls, elapsed }) => {
    const callback = vi.fn()

    debounce(callback, 200)()
    vi.advanceTimersByTime(elapsed)

    expect(callback).toHaveBeenCalledTimes(calls)
  })
})
