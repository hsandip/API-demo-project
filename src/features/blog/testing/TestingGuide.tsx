import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { LessonCard } from '@/components/learning/LessonCard'
import { ArticleSearch } from './ArticleSearch'
import { EmailSignupForm } from './EmailSignupForm'
import { createFakeArticlesServer } from './articlesApi'
import { applyPromoCode } from './pricing'
import { validateEmail } from './validation'

export function TestingGuide() {
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Tests show that code behaves as intended, so later changes don&apos;t break it quietly. This project runs{' '}
        <strong className="text-foreground">Vitest</strong> and renders components with{' '}
        <strong className="text-foreground">React Testing Library</strong>, which queries the page the way a user
        would. Run every test with <code className="font-mono text-foreground">pnpm test</code>. The demos below are
        backed by real test files in <code className="font-mono text-foreground">src/features/blog</code>.
      </p>

      <div className="grid min-w-0 gap-4 md:grid-cols-2 [&>*]:min-w-0">
        <LessonCard
          title="Unit tests"
          description="Call one pure function with known inputs and check the output. No rendering and no mocks, so these are the fastest tests."
          codeTitle="pricing.test.ts"
          code={UNIT_CODE}
        >
          <UnitLesson />
        </LessonCard>

        <LessonCard
          title="Component tests"
          description="Render a component, act like a user, and assert on what appears on screen. Query by label and role, not by CSS class."
          codeTitle="EmailSignupForm.test.tsx"
          code={COMPONENT_CODE}
        >
          <ComponentLesson />
        </LessonCard>

        <div className="md:col-span-2">
          <LessonCard
            title="Integration tests & API mocking"
            description="Test a component together with the code that calls the API. The network is replaced by a fake fetch, so the test never leaves the machine."
            codeTitle="ArticleSearch.test.tsx"
            code={INTEGRATION_CODE}
          >
            <IntegrationLesson />
          </LessonCard>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- unit tests */

interface UnitCase {
  label: string
  run: () => unknown
  expected: unknown
}

function errorMessageOf(fn: () => unknown): string {
  try {
    fn()
    return 'no error'
  } catch (error) {
    return error instanceof Error ? error.message : String(error)
  }
}

// The same claims the Vitest file makes, run here in the browser so you can watch them pass.
const UNIT_CASES: UnitCase[] = [
  { label: 'validateEmail("ada@example.com") → null', run: () => validateEmail('ada@example.com'), expected: null },
  {
    label: 'validateEmail("ada@") → error message',
    run: () => validateEmail('ada@'),
    expected: 'Enter a valid email address',
  },
  { label: 'applyPromoCode(100, "SAVE10") → 90', run: () => applyPromoCode(100, 'SAVE10'), expected: 90 },
  { label: 'applyPromoCode(20, " half ") → 10', run: () => applyPromoCode(20, ' half '), expected: 10 },
  {
    label: 'applyPromoCode(10, "NOPE") throws',
    run: () => errorMessageOf(() => applyPromoCode(10, 'NOPE')),
    expected: 'Unknown promo code: NOPE',
  },
]

function UnitLesson() {
  const [results, setResults] = useState<boolean[] | null>(null)

  const passed = results?.filter(Boolean).length ?? 0

  return (
    <div className="space-y-3">
      <Button size="sm" onClick={() => setResults(UNIT_CASES.map((c) => JSON.stringify(c.run()) === JSON.stringify(c.expected)))}>
        Run {UNIT_CASES.length} unit checks
      </Button>

      {results && (
        <p role="status" className="text-sm font-medium text-foreground">
          {passed} of {UNIT_CASES.length} passed
        </p>
      )}

      <ul className="space-y-1 text-sm">
        {UNIT_CASES.map((testCase, index) => {
          const result = results?.[index]
          return (
            <li key={testCase.label} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className={
                  result === undefined ? 'text-muted-foreground' : result ? 'text-primary' : 'text-destructive'
                }
              >
                {result === undefined ? '•' : result ? '✓' : '✗'}
              </span>
              <span className="min-w-0 break-words font-mono text-xs text-foreground">{testCase.label}</span>
            </li>
          )
        })}
      </ul>
      <p className="text-xs text-muted-foreground">
        Pure functions need no setup. Give them an input, compare the output, and add a case for every edge you care about.
      </p>
    </div>
  )
}

/* ---------------------------------------------------------- component tests */

function ComponentLesson() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Try a bad address first (<span className="font-mono text-foreground">ada@</span>), then a good one. The
        component shows an alert or a confirmation message.
      </p>
      <EmailSignupForm />
    </div>
  )
}

/* ------------------------------------------------- integration & API mocking */

function IntegrationLesson() {
  // One fake server per lesson instance, so a failure set here affects only this demo.
  const [server] = useState(() => createFakeArticlesServer(600))

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        The component calls <span className="font-mono text-foreground">searchArticles</span>, which calls a fetch
        function. Here that function is a fake server with a 0.6 s delay. Search for “react”, or force the next
        request to fail.
      </p>
      <Button size="sm" variant="outline" onClick={server.failNextRequest}>
        Fail the next request (HTTP 500)
      </Button>
      <ArticleSearch fetchImpl={server.fetch} />
    </div>
  )
}

/* --------------------------------------------------------------- code samples */

const UNIT_CODE = `// pricing.test.ts
import { describe, expect, it } from 'vitest'
import { applyPromoCode } from './pricing'

describe('applyPromoCode', () => {
  it('takes 10% off with SAVE10', () => {
    expect(applyPromoCode(100, 'SAVE10')).toBe(90)
  })

  it('throws for unknown codes', () => {
    expect(() => applyPromoCode(10, 'NOPE')).toThrow('Unknown promo code: NOPE')
  })
})`

const COMPONENT_CODE = `// EmailSignupForm.test.tsx
// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it } from 'vitest'
import { EmailSignupForm } from './EmailSignupForm'

afterEach(cleanup)

it('shows an error for a bad address', async () => {
  const user = userEvent.setup()
  render(<EmailSignupForm />)

  // Find the field by its label, the way a user would
  await user.type(screen.getByLabelText(/email/i), 'ada@')
  await user.click(screen.getByRole('button', { name: 'Join' }))

  expect(screen.getByRole('alert').textContent).toBe('Enter a valid email address')
})`

const INTEGRATION_CODE = `// ArticleSearch.test.tsx: the real component and the real searchArticles,
// with the network replaced by a fake fetch
it('sends the query and renders the results', async () => {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
    new Response(JSON.stringify([{ id: 3, title: 'State Management with React Query', tag: 'React' }])),
  )
  render(<ArticleSearch fetchImpl={fetchMock} />)

  await user.type(screen.getByRole('searchbox', { name: 'Search articles' }), 'react')
  await user.click(screen.getByRole('button', { name: 'Search' }))

  expect(await screen.findByText('State Management with React Query')).toBeTruthy()
  expect(fetchMock).toHaveBeenCalledWith('/api/articles?q=react')
})

// Or replace the global instead of injecting:
// vi.stubGlobal('fetch', fetchMock)   ...   vi.unstubAllGlobals()`
