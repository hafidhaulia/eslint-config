// @path src/hooks/use-debounced-value.ts
// @why State is set in a timer callback, not directly in the effect, and the timer is cleared.
import { useEffect, useState } from 'react'

const DEFAULT_DELAY_MS = 300

/**
 * Returns the latest value after it has stayed the same for `delayMs`.
 */
export function useDebouncedValue<T>(value: T, delayMs: number = DEFAULT_DELAY_MS): T {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delayMs)

    return () => {
      clearTimeout(timer)
    }
  }, [value, delayMs])

  return debouncedValue
}
