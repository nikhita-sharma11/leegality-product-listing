import { createSlice } from '@reduxjs/toolkit'

const uiSlice = createSlice({
  name: 'ui',
  initialState: () => ({ sidebarOpen: window.innerWidth > 720 }),
  reducers: {
    sidebarToggled: (state) => {
      state.sidebarOpen = !state.sidebarOpen
    },
    sidebarOpened: (state) => {
      state.sidebarOpen = true
    },
  },
})

export const { sidebarToggled, sidebarOpened } = uiSlice.actions
export const uiReducer = uiSlice.reducer
