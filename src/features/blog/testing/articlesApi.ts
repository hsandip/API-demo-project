// Article search client plus an in-memory fake server. The fake speaks the same
// fetch() interface as the real network, so the component can't tell the difference.
// Tests inject their own fetch mock in the same way.

export interface Article {
  id: number
  title: string
  tag: string
}

const ARTICLES: Article[] = [
  { id: 1, title: 'Getting Started with TypeScript in React', tag: 'TypeScript' },
  { id: 2, title: 'Building Responsive UIs with Tailwind CSS', tag: 'CSS' },
  { id: 3, title: 'State Management with React Query', tag: 'React' },
  { id: 4, title: 'React Router v7: Routing Best Practices', tag: 'React' },
  { id: 5, title: 'Testing React components with Vitest', tag: 'Testing' },
  { id: 6, title: 'Finding slow renders in React DevTools', tag: 'Debugging' },
  { id: 7, title: 'Virtualizing long lists', tag: 'Performance' },
  { id: 8, title: 'Code splitting with React.lazy', tag: 'Performance' },
]

/**
 * Calls the search endpoint. `fetchImpl` defaults to the global fetch, which is
 * what makes it easy to swap for a mock in tests and in the demo.
 */
export async function searchArticles(query: string, fetchImpl: typeof fetch = fetch): Promise<Article[]> {
  const response = await fetchImpl(`/api/articles?q=${encodeURIComponent(query)}`)
  if (!response.ok) throw new Error(`Search failed (HTTP ${response.status})`)
  return (await response.json()) as Article[]
}

/**
 * A fake server for the demo. Each call waits `latencyMs`, then answers with the
 * matching articles. `failNextRequest()` makes the next call return HTTP 500.
 */
export function createFakeArticlesServer(latencyMs = 600) {
  let failNext = false

  const fakeFetch = async (input: RequestInfo | URL): Promise<Response> => {
    await new Promise((resolve) => window.setTimeout(resolve, latencyMs))

    if (failNext) {
      failNext = false
      return new Response('Internal error', { status: 500 })
    }

    const url = new URL(String(input), 'http://localhost')
    const term = (url.searchParams.get('q') ?? '').toLowerCase()
    const matches = ARTICLES.filter(
      (article) => article.title.toLowerCase().includes(term) || article.tag.toLowerCase().includes(term),
    )
    return new Response(JSON.stringify(matches), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  return {
    fetch: fakeFetch as typeof fetch,
    failNextRequest: () => {
      failNext = true
    },
  }
}
