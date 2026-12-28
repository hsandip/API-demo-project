import { lazy, Suspense, useState } from 'react'
import { Button } from '@/components/ui/button'

// The dynamic import runs the first time the component is rendered, not at page load.
const HeavyChart = lazy(() => import('./HeavyChart'))

export function LazyChartDemo() {
  const [open, setOpen] = useState(false)

  return (
    <div className="space-y-3">
      <Button size="sm" variant={open ? 'outline' : 'default'} onClick={() => setOpen((value) => !value)}>
        {open ? 'Unload chart' : 'Load chart module'}
      </Button>

      {open ? (
        <Suspense
          fallback={
            <p role="status" className="text-sm text-muted-foreground">
              Loading chart module…
            </p>
          }
        >
          <HeavyChart />
        </Suspense>
      ) : (
        <p className="text-xs text-muted-foreground">
          The chart&apos;s code is not on the page yet. Open the Network tab, filter by JS, and press the button to
          watch its chunk download.
        </p>
      )}
    </div>
  )
}
