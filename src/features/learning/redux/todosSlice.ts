import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'

export interface Todo {
  id: string
  text: string
  completed: boolean
}

export interface TodosState {
  items: Todo[]
}

const initialState: TodosState = {
  items: [
    { id: 'seed-1', text: 'Dispatch an action', completed: true },
    { id: 'seed-2', text: 'Write a reducer', completed: false },
    { id: 'seed-3', text: 'Read state with useSelector', completed: false },
  ],
}

export const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    // `prepare` builds the payload (and its random id) before the reducer runs,
    // which keeps the reducer itself pure.
    addTodo: {
      reducer(state, action: PayloadAction<Todo>) {
        state.items.push(action.payload)
      },
      prepare(text: string) {
        return { payload: { id: nanoid(), text, completed: false } }
      },
    },
    toggleTodo: (state, action: PayloadAction<string>) => {
      const todo = state.items.find((item) => item.id === action.payload)
      if (todo) todo.completed = !todo.completed
    },
    removeTodo: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.id !== action.payload)
    },
    clearCompleted: (state) => {
      state.items = state.items.filter((item) => !item.completed)
    },
  },
})

export const { addTodo, toggleTodo, removeTodo, clearCompleted } = todosSlice.actions
export default todosSlice.reducer
