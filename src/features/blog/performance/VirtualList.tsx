import { memo, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { getVisibleRange } from './virtualWindow'

const ROW_HEIGHT = 40
const VIEWPORT_HEIGHT = 320
const OVERSCAN = 5
const SIZES = [1_000, 10_000, 50_000]
const TEAMS = ['Design', 'Platform', 'Growth', 'Support', 'Data']

interface Row {
  id: number
  name: string
  team: string
}

function makeRows(count: number): Row[] {
  return Array.from({ length: count }, (_, index) => ({
    id: index,
    name: `Customer ${index + 1}`,
    team: TEAMS[index % TEAMS.length],
  }))
}

// memo: rows whose data and position are unchanged are not rendered again on scroll
const RowItem = memo(function RowItem({ row, top }: { row: Row; top: number }) {
  return (
    <div
      className="absolute inset-x-0 flex items-center justify-between gap-3 border-b border-border px-3 text-sm"
      style={{ top, height: ROW_HEIGHT }}
    >
      <span className="min-w-0 truncate text-foreground">{row.name}</span>
      <span className="shrink-0 text-xs text-muted-foreground">{row.team}</span>
    </div>
  )
})

/**
 * Windowed list: only the rows near the viewport exist in the DOM. Turn windowing
 * off to see what rendering everything costs.
 */
export function VirtualList() {
  const [size, setSize] = useState(10_000)
  const [windowed, setWindowed] = useState(true)
  const [scrollTop, setScrollTop] = useState(0)

  const rows = useMemo(() => makeRows(size), [size])

  const { start, end } = windowed
    ? getVisibleRange({
        scrollTop,
        viewportHeight: VIEWPORT_HEIGHT,
        rowHeight: ROW_HEIGHT,
        itemCount: rows.length,
        overscan: OVERSCAN,
      })
    : { start: 0, end: rows.length }

  const visibleRows = rows.slice(start, end)

  function chooseSize(next: number) {
    setSize(next)
    setScrollTop(0)
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {SIZES.map((option) => (
          <Button
            key={option}
            size="sm"
            variant={option === size ? 'default' : 'outline'}
            onClick={() => chooseSize(option)}
          >
            {option.toLocaleString()} rows
          </Button>
        ))}
        <Button size="sm" variant="ghost" onClick={() => setWindowed((on) => !on)}>
          Windowing: {windowed ? 'on' : 'off'}
        </Button>
      </div>

      <p className="text-sm text-foreground">
        DOM rows rendered: <span className="font-mono tabular-nums">{visibleRows.length.toLocaleString()}</span> of{' '}
        {rows.length.toLocaleString()}
      </p>

      {/* key remounts the scroll box when the size changes, which resets its scroll position */}
      <div
        key={size}
        role="region"
        aria-label="Customer list"
        tabIndex={0}
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        className="relative overflow-y-auto rounded-md border border-border bg-background focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
        style={{ height: VIEWPORT_HEIGHT }}
      >
        <div className="relative w-full" style={{ height: rows.length * ROW_HEIGHT }}>
          {visibleRows.map((row, offset) => (
            <RowItem key={row.id} row={row} top={(start + offset) * ROW_HEIGHT} />
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Scroll the list. Each row is absolutely positioned at its index × row height, so the scrollbar stays accurate
        even though most rows are not in the DOM.
      </p>
    </div>
  )
}
