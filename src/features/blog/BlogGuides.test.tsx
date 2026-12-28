// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BlogGuides } from './BlogGuides'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BlogGuides error boundary demo', () => {
  it('catches a render error, shows the fallback, and recovers on Try again', async () => {
    // React and the boundary both log caught errors; keep the test output quiet
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<BlogGuides />)

    await user.click(screen.getByRole('tab', { name: 'Debugging' }))
    await user.click(screen.getByRole('button', { name: 'Break the widget' }))

    expect((await screen.findByRole('alert')).textContent).toContain('FlakyWidget failed while rendering')

    await user.click(screen.getByRole('button', { name: 'Fix the widget' }))
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(screen.getByText('Widget is healthy.')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('BlogGuides tabs', () => {
  it('marks the selected tab and mounts only its guide', async () => {
    const user = userEvent.setup()
    render(<BlogGuides />)

    const tablist = screen.getByRole('tablist', { name: 'Blog guide topics' })
    const testingTab = within(tablist).getByRole('tab', { name: 'React Testing' })
    expect(testingTab.getAttribute('aria-selected')).toBe('true')
    expect(screen.queryByRole('heading', { name: 'Network tab' })).toBeNull()

    await user.click(within(tablist).getByRole('tab', { name: 'Debugging' }))
    expect(within(tablist).getByRole('tab', { name: 'Debugging' }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByRole('heading', { name: 'Network tab' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Unit tests' })).toBeNull()
  })
})
