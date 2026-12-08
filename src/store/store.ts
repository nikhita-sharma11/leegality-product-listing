import { configureStore } from '@reduxjs/toolkit'
import { parseFilters, toSearchParams } from '../lib/filters'
import { filtersReducer } from './filtersSlice'
import { productsApi } from './productsApi'
import { uiReducer } from './uiSlice'

const STORAGE_KEY = 'filters'

function readSaved(): string {
  try {
    return sessionStorage.getItem(STORAGE_KEY) ?? ''
  } catch {
    return ''
  }
}

function save(search: string) {
  try {
    sessionStorage.setItem(STORAGE_KEY, search)
  } catch { }
}

export function makeStore({ pathname, search }: { pathname: string; search: string }) {
  const filters = parseFilters(new URLSearchParams(pathname === '/' ? search : readSaved()))

  const store = configureStore({
    reducer: { filters: filtersReducer, ui: uiReducer, [productsApi.reducerPath]: productsApi.reducer },
    middleware: (getDefault) => getDefault().concat(productsApi.middleware),
    preloadedState: { filters },
  })

  const persist = () => save(toSearchParams(store.getState().filters).toString())
  persist()
  store.subscribe(persist)

  return store
}

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
