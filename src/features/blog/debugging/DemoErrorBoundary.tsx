import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'

interface DemoErrorBoundaryProps {
  children: ReactNode
}

interface DemoErrorBoundaryState {
  error: Error | null
}

/**
 * A compact error boundary that fits inside a lesson card. (The app-wide
 * ErrorBoundary replaces the whole screen, which is too much for a demo.)
 * Error boundaries catch errors thrown while rendering, not errors in event handlers.
 */
export class DemoErrorBoundary extends Component<DemoErrorBoundaryProps, DemoErrorBoundaryState> {
  state: DemoErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): DemoErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[DemoErrorBoundary] caught:', error, info.componentStack)
  }

  reset = () => {
    this.setState({ error: null })
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div role="alert" className="space-y-2 rounded-md border border-border bg-destructive/10 p-3 text-sm">
        <p className="font-medium text-destructive">Caught by the boundary: {this.state.error.message}</p>
        <Button size="sm" variant="outline" onClick={this.reset}>
          Try again
        </Button>
      </div>
    )
  }
}
