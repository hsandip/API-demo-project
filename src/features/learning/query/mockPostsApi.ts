// In-memory mock API for the TanStack Query lesson. It simulates network latency
// and failures, and never touches the real API client, so the rest of the app is unaffected.

export interface Post {
  id: number
  title: string
  body: string
}

export interface NewPost {
  title: string
  body: string
}

let posts: Post[] = [
  { id: 1, title: 'Why cache server data?', body: 'Caching avoids repeated network calls for data you already have.' },
  { id: 2, title: 'Stale does not mean wrong', body: 'Stale data is still shown while a background refetch runs.' },
  { id: 3, title: 'Keys identify cache entries', body: 'Same key, same cache entry. Different key, separate entry.' },
  { id: 4, title: 'Mutate, then invalidate', body: 'After a write, mark related queries stale so they refetch.' },
  { id: 5, title: 'Loading and error states', body: 'Every query exposes status flags you can render directly.' },
]

let nextId = posts.length + 1
let failNextRequest = false

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

/** Makes the next read request reject, so you can see error states and retries. */
export function simulateFailureOnNextRequest() {
  failNextRequest = true
}

function maybeFail() {
  if (failNextRequest) {
    failNextRequest = false
    throw new Error('Simulated network error. Use Refetch to try again.')
  }
}

export async function fetchPosts(): Promise<Post[]> {
  await wait(700)
  maybeFail()
  return posts.map((post) => ({ ...post }))
}

export async function fetchPost(id: number): Promise<Post> {
  await wait(600)
  maybeFail()
  const found = posts.find((post) => post.id === id)
  if (!found) throw new Error(`Post ${id} was not found`)
  return { ...found }
}

export async function createPost(input: NewPost): Promise<Post> {
  await wait(900)
  const post: Post = { id: nextId++, ...input }
  posts = [post, ...posts]
  return { ...post }
}
