// Deliberately CPU-heavy helper for the useMemo demo: counts primes up to `limit`
// using trial division, so recalculating it visibly costs time.
export function countPrimes(limit: number): number {
  let count = 0
  for (let n = 2; n <= limit; n++) {
    let isPrime = true
    for (let divisor = 2; divisor * divisor <= n; divisor++) {
      if (n % divisor === 0) {
        isPrime = false
        break
      }
    }
    if (isPrime) count++
  }
  return count
}

// Same work, plus the elapsed time. The timer lives here, outside the component,
// so the component body stays pure.
export function timedCountPrimes(limit: number): { count: number; ms: number } {
  const start = performance.now()
  const count = countPrimes(limit)
  return { count, ms: performance.now() - start }
}
