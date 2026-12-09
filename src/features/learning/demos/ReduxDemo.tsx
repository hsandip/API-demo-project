import { useState, type FormEvent } from 'react'
import { Provider } from 'react-redux'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LessonCard } from '@/components/learning/LessonCard'
import { makeLearningStore } from '../redux/store'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { decrement, increment, incrementByAmount, reset } from '../redux/counterSlice'
import { addTodo, clearCompleted, removeTodo, toggleTodo } from '../redux/todosSlice'

export function ReduxDemo() {
  // One store per visit of the lesson, created lazily on first render
  const [store] = useState(makeLearningStore)

  return (
    <Provider store={store}>
      <div className="space-y-6">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <Term name="Store" text="One object that holds the whole app state. Created with configureStore." />
          <Term name="Slice" text="A feature's state, reducers, and action creators, created with createSlice." />
          <Term name="Action" text="A plain object describing what happened, e.g. { type: 'counter/increment' }." />
          <Term name="Reducer" text="A function (state, action) => newState. Immer makes the 'mutating' code immutable." />
          <Term name="useSelector" text="Reads a piece of state and re-renders only when that piece changes." />
          <Term name="useDispatch" text="Returns the dispatch function used to send actions to the store." />
        </dl>

        <div className="grid gap-4 md:grid-cols-2">
          <LessonCard
            title="Store & live state tree"
            description="The store is the single source of truth. This view reads the entire state with useSelector."
            codeTitle="store.ts"
            code={STORE_CODE}
          >
            <StateTree />
          </LessonCard>

          <LessonCard
            title="Slice, actions & reducers"
            description="Click the buttons to dispatch actions. The last action type shows what the reducer just handled."
            codeTitle="counterSlice.ts"
            code={COUNTER_SLICE_CODE}
          >
            <CounterLesson />
          </LessonCard>

          <div className="md:col-span-2">
            <LessonCard
              title="useSelector & useDispatch with a todo list"
              description="Add, complete, and remove tasks. Each change is an action handled by the todos slice."
              codeTitle="todosSlice.ts + TodoList.tsx"
              code={TODOS_CODE}
            >
              <TodosLesson />
            </LessonCard>
          </div>
        </div>
      </div>
    </Provider>
  )
}

function Term({ name, text }: { name: string; text: string }) {
  return (
    <div className="rounded-md border border-border bg-background p-3">
      <dt className="font-semibold text-foreground">{name}</dt>
      <dd className="mt-1 text-muted-foreground">{text}</dd>
    </div>
  )
}

function StateTree() {
  const state = useAppSelector((s) => s)
  return (
    <pre className="max-h-56 overflow-auto rounded bg-background p-3 font-mono text-xs text-foreground">
      {JSON.stringify(state, null, 2)}
    </pre>
  )
}

function CounterLesson() {
  const value = useAppSelector((state) => state.counter.value)
  const dispatch = useAppDispatch()
  const [lastAction, setLastAction] = useState('none yet')

  return (
    <div className="space-y-3">
      <p className="text-3xl font-bold tabular-nums text-foreground">{value}</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setLastAction(dispatch(decrement()).type)}>
          −1
        </Button>
        <Button size="sm" onClick={() => setLastAction(dispatch(increment()).type)}>
          +1
        </Button>
        <Button size="sm" variant="outline" onClick={() => setLastAction(dispatch(incrementByAmount(5)).type)}>
          +5 (payload)
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setLastAction(dispatch(reset()).type)}>
          Reset
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Last action dispatched: <span className="font-mono text-foreground">{lastAction}</span>
      </p>
    </div>
  )
}

function TodosLesson() {
  const todos = useAppSelector((state) => state.todos.items)
  const dispatch = useAppDispatch()
  const [text, setText] = useState('')

  const doneCount = todos.filter((todo) => todo.completed).length

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    dispatch(addTodo(trimmed))
    setText('')
  }

  return (
    <div className="space-y-3">
      <form onSubmit={handleAdd} className="flex gap-2">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What needs doing?"
          aria-label="New todo"
        />
        <Button type="submit" size="sm">
          Add
        </Button>
      </form>

      <ul className="space-y-2">
        {todos.map((todo) => (
          <li key={todo.id} className="flex items-center gap-3 rounded-md border border-border bg-background px-3 py-2">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => dispatch(toggleTodo(todo.id))}
              aria-label={`Mark "${todo.text}" as done`}
              className="size-4 accent-[var(--primary)]"
            />
            <span className={todo.completed ? 'flex-1 text-sm text-muted-foreground line-through' : 'flex-1 text-sm text-foreground'}>
              {todo.text}
            </span>
            <Button
              size="icon-xs"
              variant="ghost"
              aria-label={`Remove "${todo.text}"`}
              onClick={() => dispatch(removeTodo(todo.id))}
            >
              ×
            </Button>
          </li>
        ))}
        {todos.length === 0 && <li className="text-sm text-muted-foreground">No todos left. Add one above.</li>}
      </ul>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {doneCount} of {todos.length} done
        </span>
        <Button
          size="sm"
          variant="ghost"
          disabled={doneCount === 0}
          onClick={() => dispatch(clearCompleted())}
        >
          Clear completed
        </Button>
      </div>
    </div>
  )
}

const STORE_CODE = `import { configureStore } from '@reduxjs/toolkit'
import counterReducer from './counterSlice'
import todosReducer from './todosSlice'

export const store = configureStore({
  reducer: {
    counter: counterReducer,
    todos: todosReducer,
  },
})

// Types derived from the store, so hooks are fully typed
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

// main.tsx / lesson root:  <Provider store={store}> ... </Provider>`

const COUNTER_SLICE_CODE = `import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    // Immer lets you write "mutating" code; the result is still immutable
    increment: (state) => {
      state.value += 1
    },
    decrement: (state) => {
      state.value -= 1
    },
    incrementByAmount: (state, action: PayloadAction<number>) => {
      state.value += action.payload
    },
    reset: () => ({ value: 0 }),
  },
})

// Action creators are generated from the reducer names
export const { increment, decrement, incrementByAmount, reset } = counterSlice.actions
export default counterSlice.reducer`

const TODOS_CODE = `// Component: read with useSelector, write with useDispatch
import { useAppDispatch, useAppSelector } from './hooks'
import { addTodo, toggleTodo, removeTodo } from './todosSlice'

function TodoList() {
  const todos = useAppSelector((state) => state.todos.items)
  const dispatch = useAppDispatch()

  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id}>
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={() => dispatch(toggleTodo(todo.id))}
          />
          {todo.text}
          <button onClick={() => dispatch(removeTodo(todo.id))}>×</button>
        </li>
      ))}
      <button onClick={() => dispatch(addTodo('New task'))}>Add</button>
    </ul>
  )
}

// todosSlice.ts: prepare() builds the payload (and random id) outside the reducer
// addTodo: { reducer(state, action) { state.items.push(action.payload) },
//            prepare(text) { return { payload: { id: nanoid(), text, completed: false } } } }`
