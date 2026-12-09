import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router-dom'
import { LearningHub } from '@/features/learning/LearningHub'

export function AboutPage() {
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <h1 className="text-3xl font-bold text-foreground">About</h1>
        <p className="mt-2 text-muted-foreground">
          Learn more about this React TypeScript demo application
        </p>
      </header>

      <section className="space-y-4 rounded-lg border border-border bg-card p-6">
        <h2 className="text-xl font-semibold text-foreground">Project Overview</h2>
        <p className="text-foreground">
          This is a modern React application built with TypeScript, Vite, and Tailwind CSS. It demonstrates
          best practices for building scalable, type-safe web applications with proper routing, state
          management, and API integration.
        </p>
      </section>

      <section className="space-y-4 rounded-lg border border-border bg-card p-6">
        <h2 className="text-xl font-semibold text-foreground">Key Features</h2>
        <ul className="space-y-2 text-foreground">
          <li className="flex gap-3">
            <span className="text-primary">✓</span>
            <span>Type-safe React components with TypeScript</span>
          </li>
          <li className="flex gap-3">
            <span className="text-primary">✓</span>
            <span>Responsive design with Tailwind CSS</span>
          </li>
          <li className="flex gap-3">
            <span className="text-primary">✓</span>
            <span>User management with CRUD operations</span>
          </li>
          <li className="flex gap-3">
            <span className="text-primary">✓</span>
            <span>Authentication with JWT tokens</span>
          </li>
          <li className="flex gap-3">
            <span className="text-primary">✓</span>
            <span>Theme customization (4 themes)</span>
          </li>
          <li className="flex gap-3">
            <span className="text-primary">✓</span>
            <span>Server-side pagination and filtering</span>
          </li>
        </ul>
      </section>

      <section className="space-y-4 rounded-lg border border-border bg-card p-6">
        <h2 className="text-xl font-semibold text-foreground">Technology Stack</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <h3 className="font-semibold text-foreground">Frontend</h3>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              <li>React 19</li>
              <li>TypeScript 6.0</li>
              <li>Vite</li>
              <li>Tailwind CSS</li>
              <li>React Router 7</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Tools & Libraries</h3>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              <li>TanStack Query (React Query)</li>
              <li>Axios</li>
              <li>Sonner (Toasts)</li>
              <li>Lucide Icons</li>
              <li>Radix UI</li>
            </ul>
          </div>
        </div>
      </section>

      <LearningHub />

      <section className="flex gap-3">
        <Button onClick={() => navigate('/dashboard')}>
          Go to Dashboard
        </Button>
        <Button variant="outline" onClick={() => navigate('/blog')}>
          Read Blog
        </Button>
      </section>
    </div>
  )
}
