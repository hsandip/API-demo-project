import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { DebuggingGuide } from './debugging/DebuggingGuide'
import { PerformanceGuide } from './performance/PerformanceGuide'
import { TestingGuide } from './testing/TestingGuide'

type GuideId = 'testing' | 'debugging' | 'performance'

const GUIDES: { id: GuideId; label: string; summary: string }[] = [
  {
    id: 'testing',
    label: 'React Testing',
    summary: 'Unit, component and integration tests with Vitest and React Testing Library, including mocked API calls.',
  },
  {
    id: 'debugging',
    label: 'Debugging',
    summary: 'Console, browser and React DevTools, the Network tab, error handling, error boundaries and stack traces.',
  },
  {
    id: 'performance',
    label: 'Performance',
    summary: 'Re-renders, React.memo, useMemo, useCallback, avoiding extra state, large lists, lazy loading and code splitting.',
  },
]

/**
 * Hands-on developer guides for the Blog page. Only the selected guide is mounted,
 * so its timers, listeners and render counts start fresh each time you switch.
 */
export function BlogGuides() {
  const [guide, setGuide] = useState<GuideId>('testing')
  const active = GUIDES.find((item) => item.id === guide) ?? GUIDES[0]

  return (
    <section
      aria-labelledby="blog-guides-heading"
      className="space-y-6 rounded-lg border border-border bg-card p-4 sm:p-6"
    >
      <header className="space-y-2">
        <h2 id="blog-guides-heading" className="text-xl font-semibold text-foreground">
          Hands-on Developer Guides
        </h2>
        <p className="text-sm text-muted-foreground">
          Interactive demos of testing, debugging and performance work in this app. Try each one, then open its code.
        </p>
      </header>

      <div role="tablist" aria-label="Blog guide topics" className="flex flex-wrap gap-2">
        {GUIDES.map((item) => {
          const selected = item.id === guide
          return (
            <Button
              key={item.id}
              role="tab"
              id={`blog-guide-tab-${item.id}`}
              aria-selected={selected}
              aria-controls="blog-guide-panel"
              tabIndex={selected ? 0 : -1}
              variant={selected ? 'default' : 'outline'}
              onClick={() => setGuide(item.id)}
            >
              {item.label}
            </Button>
          )
        })}
      </div>

      <div
        role="tabpanel"
        id="blog-guide-panel"
        aria-labelledby={`blog-guide-tab-${guide}`}
        className="space-y-4"
      >
        <p className="text-sm font-medium text-foreground">{active.summary}</p>

        {guide === 'testing' && <TestingGuide />}
        {guide === 'debugging' && <DebuggingGuide />}
        {guide === 'performance' && <PerformanceGuide />}
      </div>
    </section>
  )
}
