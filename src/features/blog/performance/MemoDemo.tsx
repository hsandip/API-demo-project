import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { timedCountPrimes } from '@/features/learning/demos/countPrimes'
import { RenderTally } from '../shared/RenderTally'
import { useRenderTally } from '../shared/tallyStore'

const LIMITS = [20_000, 50_000, 100_000]

/**
 * useMemo caches an expensive result between renders. Compare the calculation
 * time with the cache on and off while you click the unrelated button.
 */
export function MemoDemo() {
  const [limit, setLimit] = useState(LIMITS[0])
  const [memoOn, setMemoOn] = useState(true)
  const [unrelated, setUnrelated] = useState(0)
  useRenderTally('Memo demo')

  // Recalculates only when `limit` or the toggle changes, not on unrelated clicks
  const memoized = useMemo(() => (memoOn ? timedCountPrimes(limit) : null), [memoOn, limit])

  // Without useMemo, the work runs on every render, including unrelated clicks
  const direct = memoOn ? null : timedCountPrimes(limit)
  const result = memoized ?? direct

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {LIMITS.map((option) => (
          <Button
            key={option}
            size="sm"
            variant={option === limit ? 'default' : 'outline'}
            onClick={() => setLimit(option)}
          >
            up to {option.toLocaleString()}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={memoOn ? 'default' : 'outline'} onClick={() => setMemoOn((on) => !on)}>
          useMemo: {memoOn ? 'on' : 'off'}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setUnrelated((count) => count + 1)}>
          Unrelated click ({unrelated})
        </Button>
      </div>

      {result && (
        <p className="text-sm text-foreground">
          Primes up to {limit.toLocaleString()}: <span className="font-mono tabular-nums">{result.count}</span>
          {' · '}calculated in{' '}
          <span className="font-mono tabular-nums">{result.ms.toFixed(1)} ms</span>
        </p>
      )}

      <p className="text-xs text-muted-foreground">
        With useMemo on, the calculated time stays the same while you click the unrelated button. With it off, the
        time is recalculated on every click, and the page becomes less responsive at the larger limits.
      </p>

      <RenderTally names={['Memo demo']} />
    </div>
  )
}
