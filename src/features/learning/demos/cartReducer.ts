// Pure reducer used by the useReducer demo. Kept outside the component file
// so it can be unit tested and so the component file only exports components.

export const PRODUCTS = [
  { id: 'coffee', name: 'Coffee', price: 3 },
  { id: 'tea', name: 'Tea', price: 2 },
  { id: 'cake', name: 'Cake', price: 5 },
] as const

export type ProductId = (typeof PRODUCTS)[number]['id']

export type CartState = Partial<Record<ProductId, number>>

export type CartAction =
  | { type: 'add'; id: ProductId }
  | { type: 'remove'; id: ProductId }
  | { type: 'clear' }

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add':
      return { ...state, [action.id]: (state[action.id] ?? 0) + 1 }

    case 'remove': {
      const nextQty = (state[action.id] ?? 0) - 1
      const next = { ...state }
      if (nextQty <= 0) {
        delete next[action.id]
      } else {
        next[action.id] = nextQty
      }
      return next
    }

    case 'clear':
      return {}
  }
}

export function cartTotal(state: CartState): number {
  return PRODUCTS.reduce((sum, product) => sum + product.price * (state[product.id] ?? 0), 0)
}
