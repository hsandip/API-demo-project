import { useEffect, useState } from 'react'

/**
 * Custom hook: returns `value` only after it has stopped changing for `delayMs`.
 * Each new value cancels the pending timer in the effect cleanup.
 */
export function useDebouncedValue<T>(value: T, delayMs = 500): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs)
    return () => window.clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
