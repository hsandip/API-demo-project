import { lazy, Suspense } from 'react'
import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router-dom'

// The hands-on guides are a large set of demos, so their code loads as a separate chunk
const BlogGuides = lazy(() =>
  import('@/features/blog/BlogGuides').then((module) => ({ default: module.BlogGuides })),
)

interface BlogPost {
  id: number
  title: string
  excerpt: string
  date: string
  category: string
}

const BLOG_POSTS: BlogPost[] = [
  {
    id: 1,
    title: 'Getting Started with TypeScript in React',
    excerpt: 'Learn how to set up TypeScript in your React project and start writing type-safe components.',
    date: 'October 28, 2026',
    category: 'TypeScript',
  },
  {
    id: 2,
    title: 'Building Responsive UIs with Tailwind CSS',
    excerpt: 'Master responsive design patterns using Tailwind CSS utility classes.',
    date: 'October 25, 2026',
    category: 'CSS',
  },
  {
    id: 3,
    title: 'State Management with React Query',
    excerpt: 'Explore how TanStack Query (React Query) simplifies server state management.',
    date: 'October 20, 2026',
    category: 'React',
  },
  {
    id: 4,
    title: 'React Router v7: Routing Best Practices',
    excerpt: 'Understand modern routing patterns and how to structure your React Router setup.',
    date: 'October 15, 2026',
    category: 'React',
  },
]

export function BlogPage() {
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <h1 className="text-3xl font-bold text-foreground">Blog</h1>
        <p className="mt-2 text-muted-foreground">
          Read articles about React, TypeScript, and modern web development
        </p>
      </header>

      <div className="space-y-4">
        {BLOG_POSTS.map((post) => (
          <article
            key={post.id}
            className="rounded-lg border border-border bg-card p-6 transition-colors hover:bg-muted/50"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold text-foreground">{post.title}</h2>
                  <span className="rounded bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                    {post.category}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{post.date}</p>
                <p className="text-foreground">{post.excerpt}</p>
              </div>
              <Button variant="outline" size="sm" className="whitespace-nowrap">
                Read More
              </Button>
            </div>
          </article>
        ))}
      </div>

      <Suspense
        fallback={
          <p role="status" className="text-sm text-muted-foreground">
            Loading hands-on guides…
          </p>
        }
      >
        <BlogGuides />
      </Suspense>

      <section className="rounded-lg border border-border bg-card p-6">
        <h2 className="text-lg font-semibold text-foreground">Subscribe to Updates</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Get notified when new articles are published
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="email"
            placeholder="Enter your email"
            className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground"
          />
          <Button>Subscribe</Button>
        </div>
      </section>

      <div className="flex justify-center">
        <Button variant="ghost" onClick={() => navigate('/about')}>
          ← Back to About
        </Button>
      </div>
    </div>
  )
}
