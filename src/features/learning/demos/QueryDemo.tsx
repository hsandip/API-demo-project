import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LessonCard } from '@/components/learning/LessonCard'
import { useNow } from '../hooks/useNow'
import { useToggle } from '../hooks/useToggle'
import { createPost, fetchPost, fetchPosts, simulateFailureOnNextRequest } from '../query/mockPostsApi'
import { postDetailPrefix, postKey, postsKey } from '../query/queryKeys'

export function QueryDemo() {
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        TanStack Query manages <strong className="text-foreground">server state</strong>: data that lives on a
        server, is fetched asynchronously, and can go stale. You describe what data a component needs with a
        query key and a fetch function; the library handles caching, loading flags, and refetching. The lessons
        below use a simulated API (about 0.5–0.9 s latency), so they work offline.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <LessonCard
          title="useQuery: loading, success & error"
          description="Each query exposes status flags. Render them directly instead of managing isLoading state yourself."
          codeTitle="useQuery.tsx"
          code={USE_QUERY_CODE}
        >
          <BasicsLesson />
        </LessonCard>

        <LessonCard
          title="Stale data & refetching"
          description="staleTime says how long cached data counts as fresh. Stale data is shown instantly, then refreshed in the background."
          codeTitle="staleTime.tsx"
          code={STALE_CODE}
        >
          <StaleLesson />
        </LessonCard>

        <LessonCard
          title="Caching by query key"
          description="Each key is its own cache entry. Revisiting a key shows cached data immediately instead of waiting for the network."
          codeTitle="caching.tsx"
          code={CACHING_CODE}
        >
          <CachingLesson />
        </LessonCard>

        <LessonCard
          title="useMutation & invalidation"
          description="Mutations write data. Afterwards, invalidateQueries marks related queries stale so they refetch and the UI matches the server."
          codeTitle="useMutation.tsx"
          code={MUTATION_CODE}
        >
          <MutationLesson />
        </LessonCard>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ useQuery basics */

function BasicsLesson() {
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: postsKey,
    queryFn: fetchPosts,
    retry: false, // fail immediately in this demo so the error state is easy to see
  })

  return (
    <div className="space-y-3">
      <StatusBadge
        label={isPending ? 'pending (first load)' : isFetching ? 'fetching' : error ? 'error' : 'success'}
        tone={error ? 'error' : isPending || isFetching ? 'info' : 'success'}
      />

      {isPending && <p className="text-sm text-muted-foreground">Loading posts…</p>}

      {error && (
        <p role="alert" className="rounded-md border border-border bg-destructive/10 p-2 text-sm text-destructive">
          {error.message}
        </p>
      )}

      {data && (
        <ul className="space-y-1 text-sm">
          {data.slice(0, 3).map((post) => (
            <li key={post.id} className="truncate text-foreground">
              • {post.title}
            </li>
          ))}
          <li className="text-xs text-muted-foreground">Showing 3 of {data.length} posts</li>
        </ul>
      )}

      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => void refetch()} disabled={isFetching}>
          Refetch
        </Button>
        <Button size="sm" variant="outline" onClick={simulateFailureOnNextRequest}>
          Fail next request
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Click “Fail next request”, then “Refetch”. The error appears while earlier data stays on screen.
      </p>
    </div>
  )
}

/* ----------------------------------------------------- staleTime & refetching */

const STALE_OPTIONS = [
  { label: '0 s', value: 0 },
  { label: '30 s', value: 30_000 },
  { label: 'Never', value: Infinity },
]

function StaleLesson() {
  const [staleTime, setStaleTime] = useState(0)
  const [polling, togglePolling] = useToggle(false)
  const now = useNow(1000)

  // Same key as the basics lesson: both cards share one cache entry
  const { data, dataUpdatedAt, isStale, isFetching, refetch } = useQuery({
    queryKey: postsKey,
    queryFn: fetchPosts,
    staleTime,
    refetchInterval: polling ? 5000 : false,
    retry: false,
  })

  const ageSeconds = dataUpdatedAt ? Math.max(0, Math.round((now - dataUpdatedAt) / 1000)) : null

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge label={isStale ? 'stale' : 'fresh'} tone={isStale ? 'info' : 'success'} />
        {isFetching && <StatusBadge label="refetching…" tone="info" />}
      </div>

      <p className="text-sm text-foreground">
        Last updated:{' '}
        <span className="font-mono tabular-nums">{ageSeconds === null ? '—' : `${ageSeconds}s ago`}</span>
        {data && <span className="text-muted-foreground"> · {data.length} posts</span>}
      </p>

      <div className="space-y-1">
        <span className="text-xs font-medium text-muted-foreground">staleTime</span>
        <div className="flex flex-wrap gap-2">
          {STALE_OPTIONS.map((option) => (
            <Button
              key={option.label}
              size="sm"
              variant={option.value === staleTime ? 'default' : 'outline'}
              onClick={() => setStaleTime(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="ghost" onClick={() => void refetch()} disabled={isFetching}>
          Refetch now
        </Button>
        <Button size="sm" variant={polling ? 'default' : 'outline'} onClick={togglePolling}>
          Auto-refetch every 5 s: {polling ? 'on' : 'off'}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        With 0 s, data is always stale, so it refetches on mount and on focus. With “Never”, it is only refetched
        when you ask.
      </p>
    </div>
  )
}

/* --------------------------------------------------------------- caching */

const POST_IDS = [1, 2, 3, 4, 5]

function CachingLesson() {
  const queryClient = useQueryClient()
  const [selectedId, setSelectedId] = useState(1)
  const now = useNow(1000)

  const { data, error, dataUpdatedAt, isPending, isFetching } = useQuery({
    queryKey: postKey(selectedId),
    queryFn: () => fetchPost(selectedId),
    staleTime: 60_000,
  })

  const ageSeconds = dataUpdatedAt ? Math.max(0, Math.round((now - dataUpdatedAt) / 1000)) : 0

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {POST_IDS.map((id) => (
          <Button
            key={id}
            size="sm"
            variant={id === selectedId ? 'default' : 'outline'}
            onClick={() => setSelectedId(id)}
          >
            Post {id}
          </Button>
        ))}
      </div>

      <div className="min-h-24 rounded-md border border-border bg-background p-3">
        {isPending && !error && <p className="text-sm text-muted-foreground">Loading post {selectedId} from the server…</p>}
        {error && <p className="text-sm text-destructive">{error.message}</p>}
        {data && (
          <>
            <h4 className="font-semibold text-foreground">{data.title}</h4>
            <p className="mt-1 text-sm text-muted-foreground">{data.body}</p>
          </>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        {isFetching && !isPending
          ? 'Fetching from the server…'
          : data
            ? `Served from cache (data is ${ageSeconds}s old, staleTime 60 s). Switch posts and come back: it loads instantly.`
            : ''}
      </p>

      <Button
        size="sm"
        variant="ghost"
        onClick={() => queryClient.removeQueries({ queryKey: postDetailPrefix, type: 'inactive' })}
      >
        Forget other cached posts
      </Button>
    </div>
  )
}

/* -------------------------------------------------------- mutation & invalidate */

function MutationLesson() {
  const queryClient = useQueryClient()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  const { data: posts, isFetching } = useQuery({
    queryKey: postsKey,
    queryFn: fetchPosts,
    retry: false,
  })

  const createMutation = useMutation({
    mutationFn: createPost,
    onSuccess: (post) => {
      toast.success(`Created “${post.title}”`)
      setTitle('')
      setBody('')
      // Mark the list stale and refetch it. Returning the promise keeps isPending true until the list is fresh.
      return queryClient.invalidateQueries({ queryKey: postsKey })
    },
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) return
    createMutation.mutate({ title: trimmedTitle, body: body.trim() || 'No description.' })
  }

  return (
    <div className="space-y-3">
      <form onSubmit={handleSubmit} className="space-y-2">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Post title" aria-label="Post title" />
        <Input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Short body (optional)" aria-label="Post body" />
        <Button type="submit" size="sm" disabled={!title.trim() || createMutation.isPending}>
          {createMutation.isPending ? 'Saving…' : 'Create post'}
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge label={`${posts?.length ?? 0} posts in cache`} tone="neutral" />
        {isFetching && <StatusBadge label="refetching list…" tone="info" />}
      </div>

      <ul className="space-y-1 text-sm">
        {posts?.slice(0, 3).map((post) => (
          <li key={post.id} className="truncate text-foreground">
            • {post.title}
          </li>
        ))}
      </ul>

      <Button
        size="sm"
        variant="outline"
        onClick={() => void queryClient.invalidateQueries({ queryKey: postsKey })}
      >
        Invalidate list
      </Button>
      <p className="text-xs text-muted-foreground">
        Creating a post invalidates the list, so the new post appears after a refetch. “Invalidate list” does the
        same thing by hand.
      </p>
    </div>
  )
}

/* ------------------------------------------------------------- shared UI */

function StatusBadge({ label, tone }: { label: string; tone: 'success' | 'error' | 'info' | 'neutral' }) {
  const toneClass = {
    success: 'bg-accent text-accent-foreground',
    error: 'bg-destructive/10 text-destructive',
    info: 'bg-secondary text-secondary-foreground',
    neutral: 'bg-secondary text-muted-foreground',
  }[tone]

  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${toneClass}`}>{label}</span>
}

const USE_QUERY_CODE = `import { useQuery } from '@tanstack/react-query'

function PostList() {
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ['learning', 'posts'], // identifies this data in the cache
    queryFn: fetchPosts,             // returns a promise
    retry: false,
  })

  if (isPending) return <p>Loading…</p>
  if (error) return <p role="alert">{error.message}</p>

  return (
    <>
      <button onClick={() => refetch()} disabled={isFetching}>Refetch</button>
      <ul>{data.map((post) => <li key={post.id}>{post.title}</li>)}</ul>
    </>
  )
}`

const STALE_CODE = `const { data, isStale, dataUpdatedAt, isFetching } = useQuery({
  queryKey: ['learning', 'posts'],
  queryFn: fetchPosts,
  staleTime: 30_000,          // fresh for 30 s; after that, stale
  refetchInterval: 5_000,     // optional: poll every 5 s
})

// Data is refetched when it is stale and a component mounts,
// the window regains focus, or the network reconnects.
// staleTime: 0 means "always stale"; Infinity means "never stale".`

const CACHING_CODE = `const { data } = useQuery({
  queryKey: ['learning', 'post', selectedId], // one cache entry per id
  queryFn: () => fetchPost(selectedId),
  staleTime: 60_000,
})

// Switching to Post 2, then back to Post 1 within 60 s:
// Post 1 comes from the cache with no network request.

// Drop cached entries you no longer need
queryClient.removeQueries({ queryKey: ['learning', 'post'], type: 'inactive' })`

const MUTATION_CODE = `import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

const queryClient = useQueryClient()
const { data: posts } = useQuery({ queryKey: ['learning', 'posts'], queryFn: fetchPosts })

const createMutation = useMutation({
  mutationFn: createPost,               // the write (POST request)
  onSuccess: () => {
    // Refetch every active query whose key starts with ['learning', 'posts']
    return queryClient.invalidateQueries({ queryKey: ['learning', 'posts'] })
  },
})

// Usage
createMutation.mutate({ title: 'Hello', body: 'World' })
// createMutation.isPending, createMutation.isError, ...`
