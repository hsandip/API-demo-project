// Stands in for a heavy dependency (a charting library, editor or map). Because it is
// loaded with React.lazy, Vite puts it in its own JavaScript chunk.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const POSTS_PER_MONTH = [42, 58, 35, 71, 64, 90, 77, 83, 69, 95, 88, 102]
const BAR_MAX_PX = 112

export default function HeavyChart() {
  const max = Math.max(...POSTS_PER_MONTH)

  return (
    <figure className="space-y-2">
      <figcaption className="text-sm font-medium text-foreground">Posts per month (demo data)</figcaption>
      <div className="flex items-end gap-1 overflow-x-auto pb-1 sm:gap-2">
        {POSTS_PER_MONTH.map((value, index) => (
          <div key={MONTHS[index]} className="flex min-w-[1.75rem] flex-1 flex-col items-center gap-1">
            <div
              className="w-full rounded-t bg-primary/80"
              style={{ height: Math.round((value / max) * BAR_MAX_PX) }}
              title={`${MONTHS[index]}: ${value}`}
            />
            <span className="text-[10px] text-muted-foreground">{MONTHS[index]}</span>
          </div>
        ))}
      </div>
    </figure>
  )
}
