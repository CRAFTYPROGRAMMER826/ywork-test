import test from 'node:test'
import assert from 'node:assert/strict'
import projectsReducer, {
  projectAdded,
  projectDeleted,
  projectStatusUpdated,
  projectUpdated,
} from '../src/store/projectsSlice.js'
import realtimeReducer, { activityAdded, connectionChanged } from '../src/store/realtimeSlice.js'

test('project reducers add, edit, update status and delete a project', () => {
  let state = { items: [] }

  state = projectsReducer(state, projectAdded({
    name: '  Release dashboard  ',
    description: '  Track launch work  ',
    status: 'Planning',
  }))

  assert.equal(state.items.length, 1)
  assert.equal(state.items[0].name, 'Release dashboard')
  assert.equal(state.items[0].description, 'Track launch work')

  const projectId = state.items[0].id
  state = projectsReducer(state, projectUpdated({
    id: projectId,
    name: 'Release control room',
    description: 'Track the final launch work',
    status: 'In Progress',
  }))
  assert.equal(state.items[0].status, 'In Progress')

  state = projectsReducer(state, projectStatusUpdated({ id: projectId, status: 'Completed' }))
  assert.equal(state.items[0].status, 'Completed')

  state = projectsReducer(state, projectDeleted(projectId))
  assert.equal(state.items.length, 0)
})

test('invalid real-time statuses are ignored', () => {
  const state = { items: [{ id: 'one', name: 'Project', status: 'Planning' }] }
  const nextState = projectsReducer(state, projectStatusUpdated({ id: 'one', status: 'Unknown' }))
  assert.equal(nextState.items[0].status, 'Planning')
})

test('real-time state tracks connection and keeps only eight recent activities', () => {
  let state = realtimeReducer(undefined, { type: 'test/initialise' })
  state = realtimeReducer(state, connectionChanged('connected'))
  assert.equal(state.connectionStatus, 'connected')

  for (let index = 0; index < 10; index += 1) {
    state = realtimeReducer(state, activityAdded({
      project: `Project ${index}`,
      action: 'was updated',
    }))
  }

  assert.equal(state.activities.length, 8)
  assert.equal(state.activities[0].project, 'Project 9')
})

