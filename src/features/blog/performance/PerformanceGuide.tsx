import { LessonCard } from '@/components/learning/LessonCard'
import { DerivedStateDemo } from './DerivedStateDemo'
import { LazyChartDemo } from './LazyChartDemo'
import { MemoDemo } from './MemoDemo'
import { RenderingDemo } from './RenderingDemo'
import { VirtualList } from './VirtualList'

export function PerformanceGuide() {
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Measure before you optimize. Most components are fast enough as they are; optimize the parts you can show are
        slow, using the render counts and timings below. The React DevTools Profiler is the next step for real apps.
      </p>

      <div className="grid min-w-0 gap-4 md:grid-cols-2 [&>*]:min-w-0">
        <LessonCard
          title="Re-renders, React.memo & useCallback"
          description="A component re-renders when its parent does. React.memo skips that when props are unchanged, but only if the props are stable too."
          codeTitle="memo.tsx"
          code={RENDER_CODE}
        >
          <RenderingDemo />
        </LessonCard>

        <LessonCard
          title="useMemo"
          description="Caches the result of an expensive calculation and reuses it until its inputs change."
          codeTitle="useMemo.tsx"
          code={MEMO_CODE}
        >
          <MemoDemo />
        </LessonCard>

        <LessonCard
          title="Avoid unnecessary state"
          description="Compute values from props and state during render instead of copying them into new state with an effect."
          codeTitle="derived.tsx"
          code={DERIVED_CODE}
        >
          <DerivedStateDemo />
        </LessonCard>

        <LessonCard
          title="Large lists: windowing"
          description="Render only the rows near the viewport. The DOM stays small even with tens of thousands of items."
          codeTitle="virtualWindow.ts"
          code={LIST_CODE}
        >
          <VirtualList />
        </LessonCard>

        <div className="md:col-span-2">
          <LessonCard
            title="Lazy loading & code splitting"
            description="Load heavy code when it is needed. React.lazy with a dynamic import() moves a module into its own chunk."
            codeTitle="lazy.tsx"
            code={LAZY_CODE}
          >
            <LazyChartDemo />
          </LessonCard>
        </div>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------- code samples */

const RENDER_CODE = `const Item = memo(function Item({ name, onPick }: Props) {
  return <button onClick={() => onPick(name)}>{name}</button>
})

function Parent() {
  const [clicks, setClicks] = useState(0)

  // Stable identity: the memoized Item skips re-rendering when clicks change
  const handlePick = useCallback((name: string) => { /* ... */ }, [])

  // A new function on every render defeats memo, even with React.memo
  // onPick={(name) => console.log(name)}

  return (
    <>
      <button onClick={() => setClicks(clicks + 1)}>{clicks}</button>
      <Item name="Memo child" onPick={handlePick} />
    </>
  )
}`

const MEMO_CODE = `const result = useMemo(() => countPrimes(limit), [limit])

// Recalculated only when \`limit\` changes.
// Clicks that change unrelated state reuse the cached value.

// Do not wrap everything: useMemo has its own cost.
// Measure first, then memoize the slow part.`

const DERIVED_CODE = `// Anti-pattern: a copy of data in state, synced with an effect.
// It renders twice per change and can drift out of sync.
const [visible, setVisible] = useState<string[]>([])
useEffect(() => {
  setVisible(titles.filter((t) => t.includes(query)))
}, [titles, query])

// Better: derive it during render. No extra state, no extra render.
const visible = titles.filter((t) => t.includes(query))

// Add useMemo only if the derivation is expensive and measured as slow.`

const LIST_CODE = `// Fixed row height lets us work out the visible slice with arithmetic
const { start, end } = getVisibleRange({
  scrollTop,           // from the scroll container's onScroll
  viewportHeight: 320,
  rowHeight: 40,
  itemCount: rows.length,
  overscan: 5,         // a few extra rows above and below
})

// Render only that slice. Position each row absolutely at its index × height.
<div style={{ height: rows.length * 40, position: 'relative' }}>
  {rows.slice(start, end).map((row, i) => (
    <Row key={row.id} row={row} top={(start + i) * 40} />
  ))}
</div>

// For variable-height rows, use a library such as TanStack Virtual.`

const LAZY_CODE = `import { lazy, Suspense, useState } from 'react'

// Vite splits this import into its own chunk and loads it on first render
const HeavyChart = lazy(() => import('./HeavyChart'))

function Report() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)}>Show chart</button>
      {open && (
        <Suspense fallback={<p>Loading…</p>}>
          <HeavyChart />
        </Suspense>
      )}
    </>
  )
}

// Also: <img loading="lazy" decoding="async" /> defers offscreen images.`
