// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { EmailSignupForm } from './EmailSignupForm'

afterEach(cleanup)

describe('EmailSignupForm', () => {
  it('shows an error for a bad address and no confirmation', async () => {
    const user = userEvent.setup()
    render(<EmailSignupForm />)

    await user.type(screen.getByLabelText(/email/i), 'ada@')
    await user.click(screen.getByRole('button', { name: 'Join' }))

    expect(screen.getByRole('alert').textContent).toBe('Enter a valid email address')
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('confirms a valid address and echoes it back', async () => {
    const user = userEvent.setup()
    render(<EmailSignupForm />)

    await user.type(screen.getByLabelText(/email/i), ' ada@example.com ')
    await user.click(screen.getByRole('button', { name: 'Join' }))

    expect(screen.getByRole('status').textContent).toBe('Thanks! Updates will go to ada@example.com.')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('clears the confirmation as soon as the user edits the field', async () => {
    const user = userEvent.setup()
    render(<EmailSignupForm />)

    await user.type(screen.getByLabelText(/email/i), 'ada@example.com')
    await user.click(screen.getByRole('button', { name: 'Join' }))
    expect(screen.getByRole('status')).toBeTruthy()

    await user.type(screen.getByLabelText(/email/i), 'x')
    expect(screen.queryByRole('status')).toBeNull()
  })
})
