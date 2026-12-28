import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RenderTally } from '../shared/RenderTally'
import { useRenderTally } from '../shared/tallyStore'

const TITLES = [
  'Getting Started with TypeScript in React',
  'Building Responsive UIs with Tailwind CSS',
  'State Management with React Query',
  'React Router v7: Routing Best Practices',
  'Testing React components with Vitest',
  'Finding slow renders in React DevTools',
  'Virtualizing long lists',
  'Code splitting with React.lazy',
]

/**
 * The list is derived from the query on every render. There is no second copy
 * of it in state, so nothing can fall out of sync and nothing extra re-renders.
 */
export function DerivedStateDemo() {
  const [query, setQuery] = useState('')
  const [descending, setDescending] = useState(false)
  useRenderTally('Derived list')

  const term = query.trim().toLowerCase()
  const visible = TITLES.filter((title) => title.toLowerCase().includes(term)).sort((a, b) =>
    descending ? b.localeCompare(a) : a.localeCompare(b),
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="search"
          aria-label="Filter titles"
          placeholder="Filter titles"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button size="default" variant="outline" onClick={() => setDescending((value) => !value)}>
          Sort: {descending ? 'Z → A' : 'A → Z'}
        </Button>
      </div>

      <p className="text-sm text-muted-foreground">
        Showing <span className="font-mono tabular-nums text-foreground">{visible.length}</span> of {TITLES.length}
      </p>

      <ul className="divide-y divide-border rounded-md border border-border bg-background text-sm">
        {visible.length === 0 && <li className="px-3 py-2 text-muted-foreground">Nothing matches.</li>}
        {visible.map((title) => (
          <li key={title} className="px-3 py-2 text-foreground">
            {title}
          </li>
        ))}
      </ul>

      <RenderTally names={['Derived list']} />
    </div>
  )
}
