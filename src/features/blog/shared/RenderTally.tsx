import { Button } from '@/components/ui/button'
import { resetRenderTally, useRenderCounts } from './tallyStore'

interface RenderTallyProps {
  /** Names passed to useRenderTally that should be shown, in display order. */
  names: string[]
}

/**
 * Live readout of how many commits each tracked component has made.
 * It is a sibling of the components it counts, so updating it does not
 * re-render them.
 */
export function RenderTally({ names }: RenderTallyProps) {
  const counts = useRenderCounts()

  return (
    <div className="space-y-2 rounded-md border border-border bg-background p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">Render counts (commits)</span>
        <Button size="xs" variant="ghost" onClick={resetRenderTally}>
          Reset
        </Button>
      </div>
      <ul aria-label="Render counts" className="grid grid-cols-1 gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
        {names.map((name) => (
          <li key={name} className="flex min-w-0 justify-between gap-2">
            <span className="truncate text-muted-foreground">{name}</span>
            <span className="font-mono tabular-nums text-foreground">{counts[name] ?? 0}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
