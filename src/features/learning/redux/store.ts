import { configureStore } from '@reduxjs/toolkit'
import counterReducer from './counterSlice'
import todosReducer from './todosSlice'

// A factory rather than a singleton: each time the lesson mounts it gets a
// fresh store, so the demo starts from its initial state every visit.
export function makeLearningStore() {
  return configureStore({
    reducer: {
      counter: counterReducer,
      todos: todosReducer,
    },
  })
}

export type LearningStore = ReturnType<typeof makeLearningStore>
export type RootState = ReturnType<LearningStore['getState']>
export type AppDispatch = LearningStore['dispatch']
