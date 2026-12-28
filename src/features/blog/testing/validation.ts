/** Returns an error message for an invalid email address, or null when it looks valid. */
export function validateEmail(value: string): string | null {
  const email = value.trim()
  if (email === '') return 'Email is required'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address'
  return null
}
