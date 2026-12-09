import { useEffect, useState } from 'react'

/**
 * Custom hook: a timestamp that refreshes every `intervalMs`.
 * Used to show "updated 12s ago" labels that keep ticking.
 */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(timer)
  }, [intervalMs])

  return now
}
