// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BlogPage } from '@/pages/BlogPage'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function renderBlog() {
  return render(
    <MemoryRouter initialEntries={['/blog']}>
      <Routes>
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/about" element={<p>About route</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('BlogPage', () => {
  it('keeps the existing posts, subscribe form and navigation', async () => {
    const user = userEvent.setup()
    renderBlog()

    expect(screen.getByRole('heading', { level: 1, name: 'Blog' })).toBeTruthy()
    expect(screen.getAllByRole('button', { name: 'Read More' })).toHaveLength(4)
    expect(screen.getByRole('heading', { name: 'Subscribe to Updates' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: '← Back to About' }))
    expect(await screen.findByText('About route')).toBeTruthy()
  })

  it('loads the hands-on guides and switches between them', async () => {
    const user = userEvent.setup()
    renderBlog()

    const tablist = await screen.findByRole('tablist', { name: 'Blog guide topics' })
    expect(screen.getByRole('heading', { name: 'Unit tests' })).toBeTruthy()

    await user.click(within(tablist).getByRole('tab', { name: 'Debugging' }))
    expect(screen.getByRole('heading', { name: 'Console' })).toBeTruthy()

    await user.click(within(tablist).getByRole('tab', { name: 'Performance' }))
    expect(screen.getByRole('heading', { name: 'useMemo' })).toBeTruthy()
  })
})
