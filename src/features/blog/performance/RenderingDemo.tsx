import { memo, useCallback, useState } from 'react'
import { Button } from '@/components/ui/button'
import { RenderTally } from '../shared/RenderTally'
import { resetRenderTally, useRenderTally } from '../shared/tallyStore'

interface ItemCardProps {
  name: string
  onPick: (name: string) => void
}

function ItemCard({ name, onPick }: ItemCardProps) {
  useRenderTally(name)

  return (
    <div className="flex flex-col gap-2 rounded-md border border-border bg-card p-3">
      <p className="text-sm font-medium text-foreground">{name}</p>
      <Button size="sm" variant="outline" onClick={() => onPick(name)}>
        Pick
      </Button>
    </div>
  )
}

// Same component, wrapped in React.memo: it re-renders only when its props change
const MemoItemCard = memo(ItemCard)

const TALLY_NAMES = ['Parent', 'Plain child', 'Memo child', 'Memo + inline callback']

/**
 * Three children receive the same props. Updating the parent re-renders the plain
 * child, skips the memo child (props unchanged), and re-renders the last memo child
 * because its inline callback is a new function on every parent render.
 */
export function RenderingDemo() {
  const [parentClicks, setParentClicks] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  useRenderTally('Parent')

  // Stable across renders, so memoized children can skip work
  const handlePick = useCallback((name: string) => setPicked(name), [])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => setParentClicks((count) => count + 1)}>
          Update parent state
        </Button>
        <span className="text-sm text-muted-foreground">
          Parent state: <span className="font-mono tabular-nums text-foreground">{parentClicks}</span>
        </span>
        <Button size="sm" variant="ghost" onClick={resetRenderTally}>
          Reset counts
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <ItemCard name="Plain child" onPick={handlePick} />
        <MemoItemCard name="Memo child" onPick={handlePick} />
        <MemoItemCard name="Memo + inline callback" onPick={(name) => setPicked(name)} />
      </div>

      <p className="text-sm text-muted-foreground">
        Last picked: <span className="text-foreground">{picked ?? 'none'}</span>
      </p>

      <RenderTally names={TALLY_NAMES} />
    </div>
  )
}
