import { configureStore } from '@reduxjs/toolkit'
import projectsReducer, { starterProjects } from './projectsSlice.js'
import realtimeReducer from './realtimeSlice.js'

const STORAGE_KEY = 'projectdesk.projects'

function loadProjects() {
  try {
    const savedProjects = JSON.parse(localStorage.getItem(STORAGE_KEY))

    if (Array.isArray(savedProjects)) {
      return savedProjects
    }
  } catch {
    // Invalid saved data should never prevent the dashboard from opening.
  }

  return starterProjects
}

export const store = configureStore({
  reducer: {
    projects: projectsReducer,
    realtime: realtimeReducer,
  },
  preloadedState: {
    projects: {
      items: loadProjects(),
    },
  },
})

store.subscribe(() => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store.getState().projects.items))
  } catch {
    // The app still works when storage is unavailable or full.
  }
})

