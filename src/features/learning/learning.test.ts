import { describe, expect, it } from 'vitest'
import { cartReducer, cartTotal } from './demos/cartReducer'
import { countPrimes, timedCountPrimes } from './demos/countPrimes'
import counterReducer, { decrement, increment, incrementByAmount, reset } from './redux/counterSlice'
import todosReducer, { addTodo, clearCompleted, removeTodo, toggleTodo } from './redux/todosSlice'
import { makeLearningStore } from './redux/store'

describe('useReducer cart demo', () => {
  it('adds, removes and clears items', () => {
    let state = cartReducer({}, { type: 'add', id: 'coffee' })
    state = cartReducer(state, { type: 'add', id: 'coffee' })
    expect(state).toEqual({ coffee: 2 })

    state = cartReducer(state, { type: 'remove', id: 'coffee' })
    expect(state).toEqual({ coffee: 1 })

    state = cartReducer(state, { type: 'remove', id: 'coffee' })
    expect(state).toEqual({})

    expect(cartReducer({ tea: 3 }, { type: 'clear' })).toEqual({})
  })

  it('never produces negative quantities when removing an absent item', () => {
    expect(cartReducer({}, { type: 'remove', id: 'cake' })).toEqual({})
  })

  it('does not mutate the previous state', () => {
    const before = { tea: 1 }
    cartReducer(before, { type: 'add', id: 'tea' })
    expect(before).toEqual({ tea: 1 })
  })

  it('computes the total from product prices', () => {
    expect(cartTotal({ coffee: 2, tea: 1, cake: 1 })).toBe(2 * 3 + 2 + 5)
    expect(cartTotal({})).toBe(0)
  })
})

describe('useMemo prime demo', () => {
  it('counts primes correctly', () => {
    expect(countPrimes(10)).toBe(4) // 2, 3, 5, 7
    expect(countPrimes(100)).toBe(25)
  })

  it('returns a count and a non-negative timing', () => {
    const result = timedCountPrimes(1000)
    expect(result.count).toBe(168)
    expect(result.ms).toBeGreaterThanOrEqual(0)
  })
})

describe('Redux counter slice', () => {
  it('handles increment, decrement, payload and reset', () => {
    let state = counterReducer(undefined, { type: '@@init' })
    expect(state.value).toBe(0)
    state = counterReducer(state, increment())
    state = counterReducer(state, incrementByAmount(5))
    expect(state.value).toBe(6)
    state = counterReducer(state, decrement())
    expect(state.value).toBe(5)
    state = counterReducer(state, reset())
    expect(state.value).toBe(0)
  })
})

describe('Redux todos slice', () => {
  it('adds, toggles, removes and clears completed todos', () => {
    let state = todosReducer(undefined, { type: '@@init' })
    const initialCount = state.items.length

    state = todosReducer(state, addTodo('Learn Redux'))
    expect(state.items).toHaveLength(initialCount + 1)
    const added = state.items[state.items.length - 1]
    expect(added.text).toBe('Learn Redux')
    expect(added.completed).toBe(false)
    expect(added.id).toBeTruthy()

    state = todosReducer(state, toggleTodo(added.id))
    expect(state.items.find((item) => item.id === added.id)?.completed).toBe(true)

    state = todosReducer(state, clearCompleted())
    expect(state.items.every((item) => !item.completed)).toBe(true)

    state = todosReducer(state, removeTodo(added.id))
    expect(state.items.find((item) => item.id === added.id)).toBeUndefined()
  })

  it('builds a store with both slices', () => {
    const store = makeLearningStore()
    expect(store.getState().counter.value).toBe(0)
    expect(store.getState().todos.items.length).toBeGreaterThan(0)
    store.dispatch(increment())
    expect(store.getState().counter.value).toBe(1)
  })
})
