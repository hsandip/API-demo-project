import { cn } from '@/lib/utils'

interface CodeBlockProps {
  code: string
  title?: string
  className?: string
}

export function CodeBlock({ code, title = 'Example', className }: CodeBlockProps) {
  return (
    <div className={cn('overflow-hidden rounded-md border border-border', className)}>
      <div className="border-b border-border bg-secondary px-3 py-1.5 text-xs font-medium text-muted-foreground">
        {title}
      </div>
      <pre className="max-h-96 overflow-auto bg-muted p-3 text-xs leading-relaxed text-foreground">
        <code className="font-mono whitespace-pre">{code}</code>
      </pre>
    </div>
  )
}
