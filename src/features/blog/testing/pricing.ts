const PROMO_RATES = new Map<string, number>([
  ['SAVE10', 0.1],
  ['HALF', 0.5],
])

/**
 * Applies a promo code to a subtotal and rounds the result to cents.
 * Throws for unknown codes, so the caller decides what the user sees.
 */
export function applyPromoCode(subtotal: number, code: string): number {
  const key = code.trim().toUpperCase()
  const rate = PROMO_RATES.get(key)
  if (rate === undefined) throw new Error(`Unknown promo code: ${key}`)
  return Math.round(subtotal * (1 - rate) * 100) / 100
}
