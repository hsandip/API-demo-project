import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { LessonCard } from '@/components/learning/LessonCard'
import { RenderTally } from '../shared/RenderTally'
import { useRenderTally } from '../shared/tallyStore'
import { DemoErrorBoundary } from './DemoErrorBoundary'

export function DebuggingGuide() {
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Good debugging starts with evidence: a console message, a failed request, a stack trace, or a breakpoint.
        Each lesson below gives you something to trigger. Keep DevTools open (⌥⌘I on macOS, F12 or Ctrl+Shift+I on
        Windows and Linux) while you try them.
      </p>

      <div className="grid min-w-0 gap-4 md:grid-cols-2 [&>*]:min-w-0">
        <LessonCard
          title="Console"
          description="Log levels, tables, groups and timers. Objects stay expandable, so log the data itself rather than a string about it."
          codeTitle="console.ts"
          code={CONSOLE_CODE}
        >
          <ConsoleLesson />
        </LessonCard>

        <LessonCard
          title="Stack traces & try/catch"
          description="An error's stack shows where it was created and the call path that led there. Keep the original error as `cause` when you wrap it."
          codeTitle="stackTrace.ts"
          code={STACK_CODE}
        >
          <StackLesson />
        </LessonCard>

        <LessonCard
          title="Network tab"
          description="fetch() rejects only when the request never reaches a server. A 404 or 500 still resolves, so check response.ok yourself."
          codeTitle="network.ts"
          code={NETWORK_CODE}
        >
          <NetworkLesson />
        </LessonCard>

        <LessonCard
          title="Error boundaries"
          description="A boundary catches errors thrown while rendering, shows a fallback, and lets the user recover without a full reload."
          codeTitle="ErrorBoundary.tsx"
          code={BOUNDARY_CODE}
        >
          <BoundaryLesson />
        </LessonCard>

        <LessonCard
          title="React DevTools"
          description="The Components tab shows the tree, props and state. Turning on “Highlight updates” flashes every component that re-rendered."
          codeTitle="devtools.txt"
          code={DEVTOOLS_CODE}
        >
          <ReactDevToolsLesson />
        </LessonCard>

        <LessonCard
          title="Breakpoints & the Sources tab"
          description="debugger pauses execution when DevTools is open. Then step through the code and inspect variables in the Scope panel."
          codeTitle="breakpoints.ts"
          code={BREAKPOINT_CODE}
        >
          <BreakpointLesson />
        </LessonCard>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- console */

const SAMPLE_POSTS = [
  { id: 1, title: 'Getting Started with TypeScript in React', category: 'TypeScript' },
  { id: 2, title: 'Building Responsive UIs with Tailwind CSS', category: 'CSS' },
  { id: 3, title: 'State Management with React Query', category: 'React' },
]

function logGroup() {
  console.group('Blog demo: grouped logs')
  console.log('step 1: load posts')
  console.log('step 2: render list')
  console.groupEnd()
}

function logTiming() {
  console.time('blog-demo-timer')
  let sum = 0
  for (let i = 0; i < 2_000_000; i++) sum += i
  console.timeEnd('blog-demo-timer')
  console.log('sum =', sum)
}

function ConsoleLesson() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-foreground">
        Open the <strong>Console</strong> tab, then press a button. Each one writes a different kind of message.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => console.log('cart updated', { items: 3, total: 42 })}>
          log
        </Button>
        <Button size="sm" variant="outline" onClick={() => console.warn('Slow request: 1.8 s')}>
          warn
        </Button>
        <Button size="sm" variant="outline" onClick={() => console.error(new Error('Payment failed (demo)'))}>
          error
        </Button>
        <Button size="sm" variant="outline" onClick={() => console.table(SAMPLE_POSTS)}>
          table
        </Button>
        <Button size="sm" variant="outline" onClick={logGroup}>
          group
        </Button>
        <Button size="sm" variant="outline" onClick={logTiming}>
          time
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Tip: the console filter box can match a word, and “Preserve log” keeps messages across page navigation.
      </p>
    </div>
  )
}

/* ------------------------------------------------------- stack & try/catch */

interface ParseOutcome {
  ok: boolean
  summary: string
  stack: string
}

const CONFIG_SAMPLES = {
  valid: '{"theme": "dark", "pageSize": 20}',
  broken: '{"theme": dark, "pageSize": 20}',
} as const

type SampleKey = keyof typeof CONFIG_SAMPLES

function parseConfig(text: string): Record<string, unknown> {
  try {
    return JSON.parse(text) as Record<string, unknown>
  } catch (cause) {
    // Wrapping adds context and keeps the original error attached as `cause`
    throw new Error('Config file is not valid JSON', { cause })
  }
}

function StackLesson() {
  const [sample, setSample] = useState<SampleKey>('broken')
  const [outcome, setOutcome] = useState<ParseOutcome | null>(null)

  function handleParse() {
    try {
      const value = parseConfig(CONFIG_SAMPLES[sample])
      setOutcome({ ok: true, summary: `Parsed ${Object.keys(value).length} keys`, stack: '' })
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error))
      const causeText = err.cause instanceof Error ? `\nCaused by: ${err.cause.message}` : ''
      setOutcome({ ok: false, summary: `${err.message}${causeText}`, stack: err.stack ?? '(no stack)' })
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(CONFIG_SAMPLES) as SampleKey[]).map((key) => (
          <Button
            key={key}
            size="sm"
            variant={sample === key ? 'default' : 'outline'}
            aria-pressed={sample === key}
            onClick={() => setSample(key)}
          >
            {key === 'valid' ? 'Valid JSON' : 'Broken JSON'}
          </Button>
        ))}
        <Button size="sm" onClick={handleParse}>
          Parse
        </Button>
      </div>

      <pre className="max-h-40 overflow-auto rounded-md bg-muted p-2 font-mono text-xs text-foreground">
        {CONFIG_SAMPLES[sample]}
      </pre>

      {outcome && (
        <div role="status" className="space-y-2">
          <p className={outcome.ok ? 'text-sm text-primary' : 'whitespace-pre-line text-sm text-destructive'}>
            {outcome.ok ? '✓ ' : '✗ '}
            {outcome.summary}
          </p>
          {outcome.stack && (
            <>
              <span className="text-xs font-medium text-muted-foreground">error.stack</span>
              <pre className="max-h-40 overflow-auto rounded-md bg-muted p-2 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-all text-foreground">
                {outcome.stack}
              </pre>
            </>
          )}
        </div>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- network */

interface RequestRecord {
  id: number
  label: string
  status: string
  ok: boolean
  ms: number
  detail: string
}

async function timedRequest(label: string, url: string, id: number, accept: string): Promise<RequestRecord> {
  const start = performance.now()
  try {
    const response = await fetch(url, { headers: { Accept: accept } })
    return {
      id,
      label,
      status: `${response.status} ${response.statusText}`.trim(),
      ok: response.ok,
      ms: Math.round(performance.now() - start),
      detail: response.headers.get('content-type') ?? 'no content-type',
    }
  } catch (error) {
    return {
      id,
      label,
      status: 'Network error',
      ok: false,
      ms: Math.round(performance.now() - start),
      detail: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

// Accept: application/json stops the dev server from falling back to index.html for a missing path.
// Hosts that rewrite every path to index.html (like the Vercel config here) will answer 200 text/html.
const NETWORK_CASES = [
  { label: 'Existing file', url: '/favicon.svg', accept: '*/*' },
  { label: 'Missing file', url: '/demo-missing-file.json', accept: 'application/json' },
  { label: 'Server unreachable', url: 'http://localhost:9/blog-demo', accept: '*/*' },
] as const

function NetworkLesson() {
  const [records, setRecords] = useState<RequestRecord[]>([])
  const sequence = useRef(0)

  async function run(index: number) {
    const testCase = NETWORK_CASES[index]
    sequence.current += 1
    const record = await timedRequest(testCase.label, testCase.url, sequence.current, testCase.accept)
    setRecords((previous) => [record, ...previous].slice(0, 5))
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-foreground">
        Open the <strong>Network</strong> tab first. Then send each request and compare the rows: status, type,
        timing, and the Preview or Response panel.
      </p>
      <p className="text-xs text-muted-foreground">
        “Missing file” returns 404 on the dev server. On a host that rewrites unknown paths to{' '}
        <span className="font-mono">index.html</span>, like this app&apos;s Vercel config, it returns 200 with{' '}
        <span className="font-mono">text/html</span>. That mismatch is a common cause of “Unexpected token &lt;” errors
        when parsing JSON.
      </p>
      <div className="flex flex-wrap gap-2">
        {NETWORK_CASES.map((testCase, index) => (
          <Button key={testCase.label} size="sm" variant="outline" onClick={() => void run(index)}>
            {testCase.label}
          </Button>
        ))}
      </div>

      {records.length > 0 && (
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full min-w-[28rem] text-left text-xs">
            <thead className="bg-secondary text-muted-foreground">
              <tr>
                <th className="px-2 py-1.5 font-medium">Request</th>
                <th className="px-2 py-1.5 font-medium">Result</th>
                <th className="px-2 py-1.5 font-medium">Time</th>
                <th className="px-2 py-1.5 font-medium">Detail</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-t border-border">
                  <td className="px-2 py-1.5 text-foreground">{record.label}</td>
                  <td className={`px-2 py-1.5 font-mono ${record.ok ? 'text-primary' : 'text-destructive'}`}>
                    {record.status}
                  </td>
                  <td className="px-2 py-1.5 font-mono tabular-nums">{record.ms} ms</td>
                  <td className="max-w-[12rem] truncate px-2 py-1.5 text-muted-foreground" title={record.detail}>
                    {record.detail}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

/* ---------------------------------------------------------- error boundary */

function FlakyWidget({ crash }: { crash: boolean }) {
  if (crash) throw new Error('FlakyWidget failed while rendering')
  return <p className="rounded-md border border-border bg-background p-3 text-sm text-foreground">Widget is healthy.</p>
}

function BoundaryLesson() {
  const [crash, setCrash] = useState(false)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="destructive" onClick={() => setCrash(true)}>
          Break the widget
        </Button>
        <Button size="sm" variant="outline" onClick={() => setCrash(false)}>
          Fix the widget
        </Button>
      </div>
      <DemoErrorBoundary>
        <FlakyWidget crash={crash} />
      </DemoErrorBoundary>
      <p className="text-xs text-muted-foreground">
        Break it, then fix it. The fallback stays until you press “Try again”, because the boundary only resets when
        asked. The error is also logged in the console.
      </p>
    </div>
  )
}

/* ------------------------------------------------------------ React DevTools */

function TrackedPanel({ name }: { name: string }) {
  useRenderTally(name)
  return <p className="rounded-md border border-border bg-background p-3 text-sm text-foreground">{name}</p>
}

function ReactDevToolsLesson() {
  const [tick, setTick] = useState(0)

  return (
    <div className="space-y-3">
      <p className="text-sm text-foreground">
        Install the React Developer Tools extension. Turn on <strong>Highlight updates when components render</strong>{' '}
        in its settings, then press the button. Every panel re-renders, because its parent did.
      </p>
      <Button size="sm" onClick={() => setTick((t) => t + 1)}>
        Re-render the parent ({tick})
      </Button>
      <div className="space-y-2">
        <TrackedPanel name="Panel A" />
        <TrackedPanel name="Panel B" />
      </div>
      <RenderTally names={['Panel A', 'Panel B']} />
    </div>
  )
}

/* ----------------------------------------------------------- breakpoints */

function BreakpointLesson() {
  const [count, setCount] = useState(0)

  function handleClick() {
    const next = count + 1
    // Pauses here while DevTools is open. Step with F10 (over) or F11 (into), and inspect `next` in the Scope panel.
    // eslint-disable-next-line no-debugger
    debugger
    setCount(next)
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-foreground">
        Open <strong>Sources</strong> and press the button. Execution pauses at the <code className="font-mono">debugger</code>{' '}
        line. Without DevTools open, the line does nothing.
      </p>
      <div className="flex items-center gap-3">
        <Button size="sm" onClick={handleClick}>
          Increment with debugger
        </Button>
        <span className="font-mono text-sm tabular-nums text-foreground">{count}</span>
      </div>
      <p className="text-xs text-muted-foreground">
        Prefer a logpoint or a conditional breakpoint over editing the code: right-click a line number in Sources.
      </p>
    </div>
  )
}

/* --------------------------------------------------------------- code samples */

const CONSOLE_CODE = `console.log('cart updated', { items: 3, total: 42 }) // objects stay expandable
console.warn('Slow request: 1.8 s')               // yellow, shows in the warnings filter
console.error(new Error('Payment failed'))          // red, includes a stack trace
console.table(posts)                               // rows and columns for arrays of objects

console.group('Checkout')                          // indents the logs inside the group
console.log('step 1: validate cart')
console.groupEnd()

console.time('render-list')                        // start a timer
console.timeEnd('render-list')                     // print elapsed time under the same label`

const STACK_CODE = `function parseConfig(text: string) {
  try {
    return JSON.parse(text)
  } catch (cause) {
    // Keep the original error as \`cause\` so its message and stack are not lost
    throw new Error('Config file is not valid JSON', { cause })
  }
}

try {
  parseConfig('{"theme": dark}')
} catch (error) {
  console.log(error.message)  // Config file is not valid JSON
  console.log(error.cause)    // the SyntaxError from JSON.parse
  console.log(error.stack)    // "Error: Config file…" followed by each call, top first
}`

const NETWORK_CODE = `const response = await fetch('/favicon.svg')

// fetch() rejects only on network failure: offline, DNS error, connection refused.
// A 404 or 500 still resolves, so check response.ok yourself.
if (!response.ok) {
  throw new Error(\`Request failed: \${response.status} \${response.statusText}\`)
}

const type = response.headers.get('content-type')`

const BOUNDARY_CODE = `class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  // Called when a child throws while rendering: switch to the fallback UI
  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  // Good place to log or send the error to a reporting service
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  reset = () => this.setState({ error: null })

  render() {
    if (this.state.error) return <Fallback onRetry={this.reset} />
    return this.props.children
  }
}

// Boundaries catch errors in rendering. For event handlers, async code and
// timers, use try/catch instead.`

const DEVTOOLS_CODE = `React Developer Tools (browser extension)

Components  The component tree, with props and state for the selected component
Profiler    Record an interaction to see which components rendered and why
Settings    "Highlight updates when components render" flashes re-rendered components

Tip: a component that re-renders with identical output is a candidate for
React.memo, once you confirm it is actually slow.`

const BREAKPOINT_CODE = `function handleSave(draft: Draft) {
  debugger           // pauses here while DevTools is open
  save(draft)
}

// In DevTools > Sources:
// - Click a line number              -> breakpoint
// - Right-click a line number        -> conditional breakpoint (e.g. draft.id === 42)
// - Right-click > Add logpoint       -> logs a value without pausing
// - Step: F10 over, F11 into, Shift+F11 out
// - Scope and Watch panels show variables while paused`
