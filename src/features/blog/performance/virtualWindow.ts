interface VisibleRangeInput {
  scrollTop: number
  viewportHeight: number
  rowHeight: number
  itemCount: number
  /** Extra rows rendered above and below the viewport, so fast scrolling shows no gaps */
  overscan: number
}

/**
 * For a fixed-height list, returns the half-open index range [start, end) that
 * must be in the DOM. Rows outside the range are never created.
 */
export function getVisibleRange({
  scrollTop,
  viewportHeight,
  rowHeight,
  itemCount,
  overscan,
}: VisibleRangeInput): { start: number; end: number } {
  if (itemCount <= 0 || rowHeight <= 0) return { start: 0, end: 0 }

  const firstVisible = Math.floor(Math.max(0, scrollTop) / rowHeight)
  const visibleCount = Math.ceil(viewportHeight / rowHeight)

  const start = Math.max(0, Math.min(firstVisible, itemCount) - overscan)
  const end = Math.min(itemCount, firstVisible + visibleCount + overscan)

  return { start, end: Math.max(start, end) }
}
