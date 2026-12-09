// Query keys for the learning lab. Prefixed with "learning" so they never collide
// with the app's own "users" cache entries.
export const postsKey = ['learning', 'posts'] as const

export const postDetailPrefix = ['learning', 'post'] as const

export const postKey = (id: number) => ['learning', 'post', id] as const
