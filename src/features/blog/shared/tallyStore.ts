import { useEffect, useSyncExternalStore } from 'react'

// A tiny shared store of render counts. A component reports one commit from an
// effect, and any RenderTally on the page subscribes to the totals. Because the
// totals live outside React state, reading them never re-renders the components
// being counted.

type Counts = Readonly<Record<string, number>>

let counts: Counts = {}
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return counts
}

function notify() {
  listeners.forEach((listener) => listener())
}

/** Counts one commit for `name`. Call it from the component you want to measure. */
export function useRenderTally(name: string) {
  useEffect(() => {
    counts = { ...counts, [name]: (counts[name] ?? 0) + 1 }
    notify()
  })
}

/** Subscribes to the totals so a component can display them live. */
export function useRenderCounts(): Counts {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

/** Clears every total. Used by the demos' Reset buttons and by tests. */
export function resetRenderTally() {
  counts = {}
  notify()
}
