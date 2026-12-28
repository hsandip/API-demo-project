import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { searchArticles, type Article } from './articlesApi'

interface ArticleSearchProps {
  /** Fetch implementation to call. Tests and the demo pass a fake; omit it to use the real fetch. */
  fetchImpl?: typeof fetch
}

type Status = 'idle' | 'loading' | 'success' | 'error'

/** Search box that calls an API and shows loading, empty, error and result states. */
export function ArticleSearch({ fetchImpl }: ArticleSearchProps) {
  const [query, setQuery] = useState('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [results, setResults] = useState<Article[]>([])
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const term = query.trim()
    setSubmittedQuery(term)
    setStatus('loading')
    setErrorMessage('')

    try {
      setResults(await searchArticles(term, fetchImpl))
      setStatus('success')
    } catch (error) {
      setResults([])
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong')
      setStatus('error')
    }
  }

  return (
    <div className="space-y-3">
      <form role="search" onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="search"
          aria-label="Search articles"
          placeholder="Try “React” or “Testing”"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button type="submit" disabled={status === 'loading'}>
          {status === 'loading' ? 'Searching…' : 'Search'}
        </Button>
      </form>

      {status === 'loading' && (
        <p role="status" className="text-sm text-muted-foreground">
          Waiting for the server…
        </p>
      )}

      {status === 'error' && (
        <p role="alert" className="rounded-md border border-border bg-destructive/10 p-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      {status === 'success' && results.length === 0 && (
        <p role="status" className="text-sm text-muted-foreground">
          No articles match “{submittedQuery}”.
        </p>
      )}

      {status === 'success' && results.length > 0 && (
        <ul aria-label="Search results" className="divide-y divide-border rounded-md border border-border">
          {results.map((article) => (
            <li key={article.id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
              <span className="min-w-0 text-foreground">{article.title}</span>
              <span className="shrink-0 rounded bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {article.tag}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
