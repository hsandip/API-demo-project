import { useCallback, useState } from 'react'

/**
 * Custom hook: boolean state with a stable `toggle` function.
 * Returns a tuple so callers can name the pieces freely: `const [open, toggle] = useToggle()`.
 */
export function useToggle(initial = false) {
  const [on, setOn] = useState(initial)
  const toggle = useCallback(() => setOn((value) => !value), [])
  return [on, toggle] as const
}
