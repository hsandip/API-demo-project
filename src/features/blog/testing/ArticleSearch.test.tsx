// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ArticleSearch } from './ArticleSearch'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('ArticleSearch with a mocked API', () => {
  it('sends the trimmed query and renders the returned articles', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse([{ id: 3, title: 'State Management with React Query', tag: 'React' }]))
    const user = userEvent.setup()
    render(<ArticleSearch fetchImpl={fetchMock} />)

    await user.type(screen.getByRole('searchbox', { name: 'Search articles' }), '  react  ')
    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect(await screen.findByRole('list', { name: 'Search results' })).toBeTruthy()
    expect(screen.getByText('State Management with React Query')).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledWith('/api/articles?q=react')
  })

  it('shows a loading state and disables the button until the response arrives', async () => {
    let respond!: (response: Response) => void
    const fetchMock = vi.fn<typeof fetch>().mockReturnValue(
      new Promise<Response>((resolve) => {
        respond = resolve
      }),
    )
    const user = userEvent.setup()
    render(<ArticleSearch fetchImpl={fetchMock} />)

    await user.type(screen.getByRole('searchbox', { name: 'Search articles' }), 'react')
    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect(screen.getByRole('status').textContent).toBe('Waiting for the server…')
    expect((screen.getByRole('button', { name: 'Searching…' }) as HTMLButtonElement).disabled).toBe(true)

    respond(jsonResponse([]))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Search' })).toBeTruthy())
  })

  it('explains when nothing matches', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([]))
    const user = userEvent.setup()
    render(<ArticleSearch fetchImpl={fetchMock} />)

    await user.type(screen.getByRole('searchbox', { name: 'Search articles' }), 'kubernetes')
    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect(await screen.findByText('No articles match “kubernetes”.')).toBeTruthy()
  })

  it('shows the HTTP status when the API fails', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response('boom', { status: 500 }))
    const user = userEvent.setup()
    render(<ArticleSearch fetchImpl={fetchMock} />)

    await user.type(screen.getByRole('searchbox', { name: 'Search articles' }), 'react')
    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect((await screen.findByRole('alert')).textContent).toBe('Search failed (HTTP 500)')
  })

  it('uses the global fetch when no fetchImpl is passed', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([]))
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    render(<ArticleSearch />)

    await user.type(screen.getByRole('searchbox', { name: 'Search articles' }), 'css')
    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect(await screen.findByText('No articles match “css”.')).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledWith('/api/articles?q=css')
  })
})
