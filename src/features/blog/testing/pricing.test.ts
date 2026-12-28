import { describe, expect, it } from 'vitest'
import { applyPromoCode } from './pricing'
import { validateEmail } from './validation'

describe('validateEmail', () => {
  it('accepts a normal address', () => {
    expect(validateEmail('ada@example.com')).toBeNull()
  })

  it('trims spaces before checking', () => {
    expect(validateEmail('  ada@example.com  ')).toBeNull()
  })

  it('asks for a value when the field is empty', () => {
    expect(validateEmail('   ')).toBe('Email is required')
  })

  it.each(['ada@', 'ada.example.com', 'ada@example', 'a b@c.com'])('rejects %s', (value) => {
    expect(validateEmail(value)).toBe('Enter a valid email address')
  })
})

describe('applyPromoCode', () => {
  it('takes 10% off with SAVE10', () => {
    expect(applyPromoCode(100, 'SAVE10')).toBe(90)
  })

  it('ignores case and surrounding spaces', () => {
    expect(applyPromoCode(20, ' half ')).toBe(10)
  })

  it('rounds the result to cents', () => {
    expect(applyPromoCode(10.01, 'SAVE10')).toBe(9.01)
  })

  it('throws for unknown codes', () => {
    expect(() => applyPromoCode(10, 'NOPE')).toThrow('Unknown promo code: NOPE')
  })
})
