import { createContext, memo, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LessonCard } from '@/components/learning/LessonCard'
import { useToggle } from '../hooks/useToggle'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { cartReducer, cartTotal, PRODUCTS } from './cartReducer'
import { timedCountPrimes } from './countPrimes'

export function HooksDemo() {
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Hooks let function components hold state, run side effects, and share logic. Each lesson below is a
        working demo; open <strong className="text-foreground">Show code</strong> to see how it is built.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <LessonCard
          title="useState"
          description="Local state. Calling the setter schedules a re-render with the new value."
          codeTitle="useState.tsx"
          code={USE_STATE_CODE}
        >
          <UseStateDemo />
        </LessonCard>

        <LessonCard
          title="useEffect"
          description="Runs side effects after render. Return a cleanup function to undo them."
          codeTitle="useEffect.tsx"
          code={USE_EFFECT_CODE}
        >
          <UseEffectDemo />
        </LessonCard>

        <LessonCard
          title="useContext"
          description="Reads a context value from any depth, so no props need to be passed down each level."
          codeTitle="useContext.tsx"
          code={USE_CONTEXT_CODE}
        >
          <UseContextDemo />
        </LessonCard>

        <LessonCard
          title="useReducer"
          description="Moves state changes into a pure reducer that responds to named actions. Good for related, multi-step state."
          codeTitle="useReducer.tsx"
          code={USE_REDUCER_CODE}
        >
          <UseReducerDemo />
        </LessonCard>

        <LessonCard
          title="useRef"
          description="A mutable box that survives re-renders. Changing .current does not trigger a re-render."
          codeTitle="useRef.tsx"
          code={USE_REF_CODE}
        >
          <UseRefDemo />
        </LessonCard>

        <LessonCard
          title="useMemo"
          description="Caches a computed value and recalculates only when its dependencies change."
          codeTitle="useMemo.tsx"
          code={USE_MEMO_CODE}
        >
          <UseMemoDemo />
        </LessonCard>

        <LessonCard
          title="useCallback"
          description="Caches a function between renders. Pairs with React.memo so children skip unnecessary re-renders."
          codeTitle="useCallback.tsx"
          code={USE_CALLBACK_CODE}
        >
          <UseCallbackDemo />
        </LessonCard>

        <LessonCard
          title="Custom hook: useToggle & useDebouncedValue"
          description="Extract reusable stateful logic into a function whose name starts with use."
          codeTitle="customHooks.ts"
          code={CUSTOM_HOOK_CODE}
        >
          <CustomHooksDemo />
        </LessonCard>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ useState */

function UseStateDemo() {
  const [count, setCount] = useState(0)
  const [step, setStep] = useState(1)

  return (
    <div className="space-y-3">
      <p className="text-3xl font-bold tabular-nums text-foreground">{count}</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setCount((c) => c - step)}>
          -{step}
        </Button>
        <Button size="sm" onClick={() => setCount((c) => c + step)}>
          +{step}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setCount(0)}>
          Reset
        </Button>
      </div>
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        Step
        <Input
          type="number"
          min={1}
          value={step}
          onChange={(e) => setStep(Math.max(1, Number(e.target.value) || 1))}
          className="w-24"
        />
      </label>
    </div>
  )
}

const USE_STATE_CODE = `import { useState } from 'react'

function Counter() {
  const [count, setCount] = useState(0)
  const [step, setStep] = useState(1)

  return (
    <>
      <p>{count}</p>
      {/* Functional update: uses the latest value, safe in event handlers */}
      <button onClick={() => setCount((c) => c + step)}>+{step}</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </>
  )
}`

/* ----------------------------------------------------------------- useEffect */

function UseEffectDemo() {
  const [running, toggleRunning] = useToggle(false)
  const [seconds, setSeconds] = useState(0)

  // The effect starts a timer while `running` is true. Returning a cleanup
  // stops the timer when `running` changes or the component unmounts.
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [running])

  return (
    <div className="space-y-3">
      <p className="text-3xl font-bold tabular-nums text-foreground">{seconds}s</p>
      <div className="flex gap-2">
        <Button size="sm" onClick={toggleRunning}>
          {running ? 'Pause' : 'Start'}
        </Button>
        <Button size="sm" variant="outline" onClick={() => setSeconds(0)}>
          Reset
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Leave the page while running: the cleanup clears the interval so nothing leaks.
      </p>
    </div>
  )
}

const USE_EFFECT_CODE = `import { useEffect, useState } from 'react'

function Timer() {
  const [running, setRunning] = useState(false)
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    // Cleanup: runs before the next effect and on unmount
    return () => window.clearInterval(id)
  }, [running]) // re-run only when "running" changes

  return <button onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : 'Start'}</button>
}`

/* ---------------------------------------------------------------- useContext */

interface PrefsValue {
  compact: boolean
  toggleCompact: () => void
}

const PrefsContext = createContext<PrefsValue | null>(null)

function usePrefs() {
  const value = useContext(PrefsContext)
  if (!value) throw new Error('usePrefs must be used inside PrefsContext.Provider')
  return value
}

function UseContextDemo() {
  const [compact, toggleCompact] = useToggle(false)
  // Memoize the context value so consumers only re-render when it really changes
  const value = useMemo(() => ({ compact, toggleCompact }), [compact, toggleCompact])

  return (
    <PrefsContext.Provider value={value}>
      <div className="space-y-3">
        <CompactToggle />
        <PreviewCard />
      </div>
    </PrefsContext.Provider>
  )
}

function CompactToggle() {
  const { compact, toggleCompact } = usePrefs()
  return (
    <Button size="sm" variant="outline" onClick={toggleCompact}>
      Compact mode: {compact ? 'On' : 'Off'}
    </Button>
  )
}

function PreviewCard() {
  // Two levels away from the provider, yet it reads the value directly
  const { compact } = usePrefs()
  return (
    <div className={`rounded-md border border-border bg-card ${compact ? 'p-2 text-xs' : 'p-5 text-sm'}`}>
      This card reads <code className="font-mono">compact</code> from context without receiving it as a prop.
    </div>
  )
}

const USE_CONTEXT_CODE = `import { createContext, useContext, useMemo, useState } from 'react'

const PrefsContext = createContext(null)

export function PrefsProvider({ children }) {
  const [compact, setCompact] = useState(false)
  const value = useMemo(
    () => ({ compact, toggleCompact: () => setCompact((c) => !c) }),
    [compact]
  )
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>
}

// Any descendant, at any depth, reads the shared value
function PreviewCard() {
  const { compact } = useContext(PrefsContext)
  return <div className={compact ? 'p-2' : 'p-5'}>...</div>
}`

/* ---------------------------------------------------------------- useReducer */

function UseReducerDemo() {
  const [cart, dispatch] = useReducer(cartReducer, {})
  const total = cartTotal(cart)

  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {PRODUCTS.map((product) => {
          const qty = cart[product.id] ?? 0
          return (
            <li key={product.id} className="flex items-center justify-between gap-2 text-sm">
              <span className="text-foreground">
                {product.name} <span className="text-muted-foreground">(${product.price})</span>
              </span>
              <span className="flex items-center gap-2">
                <Button
                  size="icon-xs"
                  variant="outline"
                  aria-label={`Remove one ${product.name}`}
                  disabled={qty === 0}
                  onClick={() => dispatch({ type: 'remove', id: product.id })}
                >
                  −
                </Button>
                <span className="w-6 text-center tabular-nums">{qty}</span>
                <Button
                  size="icon-xs"
                  aria-label={`Add one ${product.name}`}
                  onClick={() => dispatch({ type: 'add', id: product.id })}
                >
                  +
                </Button>
              </span>
            </li>
          )
        })}
      </ul>
      <div className="flex items-center justify-between border-t border-border pt-3">
        <span className="text-sm font-semibold text-foreground">Total: ${total}</span>
        <Button size="sm" variant="ghost" onClick={() => dispatch({ type: 'clear' })}>
          Clear cart
        </Button>
      </div>
    </div>
  )
}

const USE_REDUCER_CODE = `import { useReducer } from 'react'

function cartReducer(state, action) {
  switch (action.type) {
    case 'add':
      return { ...state, [action.id]: (state[action.id] ?? 0) + 1 }
    case 'remove': {
      const qty = (state[action.id] ?? 0) - 1
      const next = { ...state }
      if (qty <= 0) delete next[action.id]
      else next[action.id] = qty
      return next
    }
    case 'clear':
      return {}
  }
}

function Cart() {
  const [cart, dispatch] = useReducer(cartReducer, {})
  return <button onClick={() => dispatch({ type: 'add', id: 'coffee' })}>Add coffee</button>
}`

/* ------------------------------------------------------------------- useRef */

function UseRefDemo() {
  const inputRef = useRef<HTMLInputElement>(null)
  const renderCountRef = useRef(0)
  const [reportedRenders, setReportedRenders] = useState<number | null>(null)

  // Updating a ref here does not cause a re-render; it just remembers a value
  useEffect(() => {
    renderCountRef.current += 1
  })

  return (
    <div className="space-y-3">
      <Input ref={inputRef} placeholder="Click “Focus input” to jump here" />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => inputRef.current?.focus()}>
          Focus input
        </Button>
        <Button size="sm" variant="outline" onClick={() => setReportedRenders(renderCountRef.current)}>
          Read render count
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {reportedRenders === null
          ? 'Refs hold values that persist across renders without triggering them.'
          : `This component had rendered ${reportedRenders} time(s) as of your last click.`}
      </p>
    </div>
  )
}

const USE_REF_CODE = `import { useEffect, useRef } from 'react'

function SearchBox() {
  const inputRef = useRef(null) // points at the real <input> DOM node
  const renders = useRef(0)     // plain mutable value

  useEffect(() => {
    renders.current += 1        // no re-render triggered
  })

  return (
    <>
      <input ref={inputRef} />
      <button onClick={() => inputRef.current.focus()}>Focus</button>
    </>
  )
}`

/* ------------------------------------------------------------------- useMemo */

function UseMemoDemo() {
  const [limit, setLimit] = useState(50000)
  const [ticks, setTicks] = useState(0)

  // Only recalculates when `limit` changes, not when unrelated state (ticks) changes
  const result = useMemo(() => timedCountPrimes(limit), [limit])

  return (
    <div className="space-y-3">
      <p className="text-sm text-foreground">
        Primes up to <span className="font-mono">{limit.toLocaleString()}</span>:{' '}
        <span className="font-semibold tabular-nums">{result.count.toLocaleString()}</span>
      </p>
      <p className="text-xs text-muted-foreground">Computed in {result.ms.toFixed(1)} ms</p>
      <div className="flex flex-wrap gap-2">
        {[20000, 50000, 200000].map((value) => (
          <Button
            key={value}
            size="sm"
            variant={value === limit ? 'default' : 'outline'}
            onClick={() => setLimit(value)}
          >
            {value.toLocaleString()}
          </Button>
        ))}
        <Button size="sm" variant="ghost" onClick={() => setTicks((t) => t + 1)}>
          Unrelated re-render ({ticks})
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Click the unrelated re-render button: the ms value stays the same because the memoized result is reused.
      </p>
    </div>
  )
}

const USE_MEMO_CODE = `import { useMemo, useState } from 'react'

function PrimeCounter() {
  const [limit, setLimit] = useState(50000)
  const [ticks, setTicks] = useState(0)

  // Recalculated only when limit changes
  const count = useMemo(() => countPrimes(limit), [limit])

  return (
    <>
      <p>Primes up to {limit}: {count}</p>
      <button onClick={() => setTicks((t) => t + 1)}>Re-render ({ticks})</button>
    </>
  )
}`

/* ----------------------------------------------------------------- useCallback */

interface CountedRowProps {
  label: string
  onSelect: (label: string) => void
  onRendered: () => void
}

// React.memo: skips re-rendering when its props are shallow-equal to last time
const CountedRow = memo(function CountedRow({ label, onSelect, onRendered }: CountedRowProps) {
  useEffect(() => {
    onRendered()
  })

  return (
    <button
      type="button"
      onClick={() => onSelect(label)}
      className="w-full rounded-md border border-border bg-card px-3 py-2 text-left text-sm text-foreground hover:bg-accent"
    >
      {label}
    </button>
  )
})

const ROW_LABELS = ['Alpha', 'Beta', 'Gamma']

function UseCallbackDemo() {
  const [stable, toggleStable] = useToggle(true)
  const [parentRenders, setParentRenders] = useState(0)
  const [picked, setPicked] = useState('None yet')
  const childRendersRef = useRef(0)
  const [reportedChildRenders, setReportedChildRenders] = useState<number | null>(null)

  const onRendered = useCallback(() => {
    childRendersRef.current += 1
  }, [])

  // Stable identity: the same function object across parent renders
  const stableSelect = useCallback((label: string) => setPicked(label), [])
  // New identity on every parent render: defeats React.memo on the children
  const inlineSelect = (label: string) => setPicked(label)

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {ROW_LABELS.map((label) => (
          <CountedRow
            key={label}
            label={label}
            onSelect={stable ? stableSelect : inlineSelect}
            onRendered={onRendered}
          />
        ))}
      </div>
      <p className="text-sm text-foreground">
        Picked: <span className="font-semibold">{picked}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={toggleStable}>
          Handler: {stable ? 'useCallback (stable)' : 'inline (new each render)'}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setParentRenders((n) => n + 1)}>
          Re-render parent ({parentRenders})
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setReportedChildRenders(childRendersRef.current)}>
          Read child renders
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {reportedChildRenders === null
          ? 'Switch the handler, re-render the parent, then read the child render count to compare.'
          : `Row components rendered ${reportedChildRenders} time(s) in total as of your click.`}
      </p>
    </div>
  )
}

const USE_CALLBACK_CODE = `import { memo, useCallback, useState } from 'react'

const Row = memo(function Row({ label, onSelect }) {
  return <button onClick={() => onSelect(label)}>{label}</button>
})

function List() {
  const [picked, setPicked] = useState('None')

  // Same function identity across renders, so memo(Row) can skip work
  const handleSelect = useCallback((label) => setPicked(label), [])

  return (
    <>
      {['Alpha', 'Beta'].map((label) => (
        <Row key={label} label={label} onSelect={handleSelect} />
      ))}
      <p>Picked: {picked}</p>
    </>
  )
}`

/* ------------------------------------------------------------ custom hooks */

function CustomHooksDemo() {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebouncedValue(query, 500)
  const [showDetails, toggleDetails] = useToggle(false)

  return (
    <div className="space-y-3">
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Type quickly, then pause…"
        aria-label="Debounced search demo"
      />
      <p className="text-sm text-foreground">
        Live value: <span className="font-mono">{query || '—'}</span>
      </p>
      <p className="text-sm text-foreground">
        Debounced (500 ms): <span className="font-mono">{debouncedQuery || '—'}</span>
      </p>
      <Button size="sm" variant="outline" onClick={toggleDetails}>
        {showDetails ? 'Hide' : 'Show'} details
      </Button>
      {showDetails && (
        <p className="rounded-md border border-border bg-card p-3 text-xs text-muted-foreground">
          useToggle owns a boolean and returns a stable toggle function. useDebouncedValue only passes a value
          through after it has stopped changing, so you can call an API with the debounced value.
        </p>
      )}
    </div>
  )
}

const CUSTOM_HOOK_CODE = `import { useCallback, useEffect, useState } from 'react'

// Custom hook: reusable logic, named with the "use" prefix
export function useToggle(initial = false) {
  const [on, setOn] = useState(initial)
  const toggle = useCallback(() => setOn((v) => !v), [])
  return [on, toggle]
}

export function useDebouncedValue(value, delayMs = 500) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])
  return debounced
}

// Usage
const [open, toggleOpen] = useToggle()
const search = useDebouncedValue(query)`
