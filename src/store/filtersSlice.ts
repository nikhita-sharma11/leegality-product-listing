import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Filters } from '../lib/filters'

export const emptyFilters: Filters = {
  query: '',
  categories: [],
  brands: [],
  minPrice: null,
  maxPrice: null,
  sort: '',
  page: 1,
}

const filtersSlice = createSlice({
  name: 'filters',
  initialState: emptyFilters,
  reducers: {
    filtersChanged: (state, action: PayloadAction<Partial<Omit<Filters, 'page'>>>) => ({
      ...state,
      ...action.payload,
      page: 1,
    }),
    pageChanged: (state, action: PayloadAction<number>) => {
      state.page = action.payload
    },
    filtersCleared: (state) => ({ ...emptyFilters, sort: state.sort }),
  },
})

export const { filtersChanged, pageChanged, filtersCleared } = filtersSlice.actions
export const filtersReducer = filtersSlice.reducer
