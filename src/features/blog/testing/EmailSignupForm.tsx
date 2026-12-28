import { useId, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { validateEmail } from './validation'

/** A small form with validation. Easy to test: it has labels, roles and clear messages. */
export function EmailSignupForm() {
  const inputId = useId()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = validateEmail(email)
    setError(message)
    setConfirmed(message ? null : email.trim())
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      <div className="space-y-1.5">
        <label htmlFor={inputId} className="text-sm font-medium text-foreground">
          Email
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id={inputId}
            type="text"
            placeholder="you@example.com"
            value={email}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${inputId}-error` : undefined}
            onChange={(event) => {
              setEmail(event.target.value)
              setConfirmed(null)
            }}
          />
          <Button type="submit">Join</Button>
        </div>
      </div>

      {error && (
        <p id={`${inputId}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {confirmed && (
        <p role="status" className="text-sm text-foreground">
          Thanks! Updates will go to {confirmed}.
        </p>
      )}
    </form>
  )
}
