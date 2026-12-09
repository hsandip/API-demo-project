import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { HooksDemo } from './demos/HooksDemo'
import { ReduxDemo } from './demos/ReduxDemo'
import { QueryDemo } from './demos/QueryDemo'

type TopicId = 'hooks' | 'redux' | 'query'

const TOPICS: { id: TopicId; label: string; summary: string }[] = [
  {
    id: 'hooks',
    label: 'React Hooks',
    summary: 'State, effects, context, reducers, refs, memoization, and custom hooks.',
  },
  {
    id: 'redux',
    label: 'Redux Toolkit',
    summary: 'Store, slices, actions, reducers, useSelector, and useDispatch.',
  },
  {
    id: 'query',
    label: 'TanStack Query',
    summary: 'useQuery, useMutation, caching, stale data, refetching, and invalidation.',
  },
]

/**
 * Interactive learning section for the About page. Only the selected topic is
 * mounted, so each demo starts fresh and its timers and listeners are cleaned up
 * when you switch away.
 */
export function LearningHub() {
  const [topic, setTopic] = useState<TopicId>('hooks')
  const active = TOPICS.find((item) => item.id === topic) ?? TOPICS[0]

  return (
    <section aria-labelledby="learning-lab-heading" className="space-y-6 rounded-lg border border-border bg-card p-6">
      <header className="space-y-2">
        <h2 id="learning-lab-heading" className="text-xl font-semibold text-foreground">
          Interactive React Learning Lab
        </h2>
        <p className="text-sm text-muted-foreground">
          Hands-on demos of the libraries behind this app. Try each example, then open the code to see how it works.
        </p>
      </header>

      <div role="tablist" aria-label="Learning topics" className="flex flex-wrap gap-2">
        {TOPICS.map((item) => {
          const selected = item.id === topic
          return (
            <Button
              key={item.id}
              role="tab"
              id={`learning-tab-${item.id}`}
              aria-selected={selected}
              aria-controls="learning-panel"
              tabIndex={selected ? 0 : -1}
              variant={selected ? 'default' : 'outline'}
              onClick={() => setTopic(item.id)}
            >
              {item.label}
            </Button>
          )
        })}
      </div>

      <div
        role="tabpanel"
        id="learning-panel"
        aria-labelledby={`learning-tab-${topic}`}
        className="space-y-4"
      >
        <p className="text-sm font-medium text-foreground">{active.summary}</p>

        {topic === 'hooks' && <HooksDemo />}
        {topic === 'redux' && <ReduxDemo />}
        {topic === 'query' && <QueryDemo />}
      </div>
    </section>
  )
}
