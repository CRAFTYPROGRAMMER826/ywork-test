import { createSlice, nanoid } from '@reduxjs/toolkit'

const realtimeSlice = createSlice({
  name: 'realtime',
  initialState: {
    connectionStatus: 'disconnected',
    activities: [],
  },
  reducers: {
    connectionChanged(state, action) {
      state.connectionStatus = action.payload
    },
    activityAdded: {
      reducer(state, action) {
        state.activities.unshift(action.payload)
        state.activities = state.activities.slice(0, 8)
      },
      prepare({ project, action, occurredAt = new Date().toISOString(), tone = 'violet' }) {
        return {
          payload: {
            id: nanoid(),
            project,
            action,
            occurredAt,
            tone,
          },
        }
      },
    },
  },
})

export const { activityAdded, connectionChanged } = realtimeSlice.actions
export default realtimeSlice.reducer

