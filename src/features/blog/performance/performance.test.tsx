// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { resetRenderTally } from '../shared/tallyStore'
import { RenderingDemo } from './RenderingDemo'
import { VirtualList } from './VirtualList'
import { getVisibleRange } from './virtualWindow'

beforeEach(() => {
  resetRenderTally()
})

afterEach(cleanup)

function tallyFor(name: string): number {
  const list = screen.getByRole('list', { name: 'Render counts' })
  const item = within(list).getByText(name).closest('li')
  return Number(item?.lastElementChild?.textContent)
}

describe('React.memo and useCallback', () => {
  it('re-renders the plain child on every parent update, but skips the memoized child', async () => {
    const user = userEvent.setup()
    render(<RenderingDemo />)

    const plainBefore = tallyFor('Plain child')
    const memoBefore = tallyFor('Memo child')
    const inlineBefore = tallyFor('Memo + inline callback')

    for (let i = 0; i < 3; i++) {
      await user.click(screen.getByRole('button', { name: 'Update parent state' }))
    }

    expect(tallyFor('Plain child')).toBe(plainBefore + 3)
    // Same props and a stable callback: memo skips every update
    expect(tallyFor('Memo child')).toBe(memoBefore)
    // A new inline function each render defeats memo
    expect(tallyFor('Memo + inline callback')).toBe(inlineBefore + 3)
  })
})

describe('windowed list', () => {
  it('renders only a small window of 10,000 rows', () => {
    render(<VirtualList />)

    const renderedNames = screen.getAllByText(/^Customer \d+$/)
    expect(renderedNames.length).toBeGreaterThan(0)
    expect(renderedNames.length).toBeLessThan(30)
  })
})

describe('getVisibleRange', () => {
  const base = { viewportHeight: 320, rowHeight: 40, overscan: 5 }

  it('starts at the top and adds overscan below the viewport', () => {
    expect(getVisibleRange({ ...base, scrollTop: 0, itemCount: 10_000 })).toEqual({ start: 0, end: 13 })
  })

  it('adds overscan above and below while scrolled', () => {
    expect(getVisibleRange({ ...base, scrollTop: 400, itemCount: 10_000 })).toEqual({ start: 5, end: 23 })
  })

  it('clamps at the end of the list', () => {
    expect(getVisibleRange({ ...base, scrollTop: 1_000_000, itemCount: 100 })).toEqual({ start: 95, end: 100 })
  })

  it('returns an empty range for an empty list', () => {
    expect(getVisibleRange({ ...base, scrollTop: 0, itemCount: 0 })).toEqual({ start: 0, end: 0 })
  })
})
