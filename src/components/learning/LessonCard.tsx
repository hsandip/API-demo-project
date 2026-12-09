import type { ReactNode } from 'react'
import { CodeBlock } from './CodeBlock'

interface LessonCardProps {
  title: string
  description: string
  code: string
  codeTitle?: string
  children: ReactNode
}

/**
 * One lesson: a short explanation, a live interactive demo, and the code
 * behind it (collapsed by default so the demos stay the focus).
 */
export function LessonCard({ title, description, code, codeTitle, children }: LessonCardProps) {
  return (
    <article className="flex flex-col gap-4 rounded-lg border border-border bg-background p-4">
      <header className="space-y-1">
        <h3 className="font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </header>

      <div className="flex-1 rounded-md bg-muted/50 p-4">{children}</div>

      <details className="group">
        <summary className="cursor-pointer text-sm font-medium text-primary select-none">
          Show code
        </summary>
        <div className="mt-2">
          <CodeBlock code={code} title={codeTitle} />
        </div>
      </details>
    </article>
  )
}
