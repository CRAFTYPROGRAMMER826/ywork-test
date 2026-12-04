import { createSlice, nanoid } from '@reduxjs/toolkit'

export const PROJECT_STATUSES = ['Planning', 'In Progress', 'Completed']

export const starterProjects = [
  {
    id: 'marketing-website',
    name: 'Marketing website',
    description: 'Refresh the main site before the product launch.',
    status: 'In Progress',
    createdAt: '2026-11-28T09:30:00.000Z',
  },
  {
    id: 'mobile-app-research',
    name: 'Mobile app research',
    description: 'Interview users and document the first release scope.',
    status: 'Planning',
    createdAt: '2026-11-26T11:00:00.000Z',
  },
  {
    id: 'client-portal',
    name: 'Client portal',
    description: 'Build the dashboard for client reports and billing.',
    status: 'Completed',
    createdAt: '2026-11-19T08:15:00.000Z',
  },
]

const projectsSlice = createSlice({
  name: 'projects',
  initialState: {
    items: starterProjects,
  },
  reducers: {
    projectAdded: {
      reducer(state, action) {
        state.items.unshift(action.payload)
      },
      prepare({ name, description, status }) {
        return {
          payload: {
            id: nanoid(),
            name: name.trim(),
            description: description.trim(),
            status,
            createdAt: new Date().toISOString(),
          },
        }
      },
    },
    projectUpdated(state, action) {
      const project = state.items.find((item) => item.id === action.payload.id)

      if (project) {
        project.name = action.payload.name.trim()
        project.description = action.payload.description.trim()
        project.status = action.payload.status
      }
    },
    projectDeleted(state, action) {
      state.items = state.items.filter((project) => project.id !== action.payload)
    },
    projectStatusUpdated(state, action) {
      const project = state.items.find((item) => item.id === action.payload.id)
      if (project && PROJECT_STATUSES.includes(action.payload.status)) {
        project.status = action.payload.status
      }
    },
  },
})

export const { projectAdded, projectUpdated, projectDeleted, projectStatusUpdated } = projectsSlice.actions
export default projectsSlice.reducer

