import { useEffect, useRef } from 'react'
import { useDispatch } from 'react-redux'
import { projectStatusUpdated } from '../store/projectsSlice.js'
import { activityAdded, connectionChanged } from '../store/realtimeSlice.js'

const SOCKET_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8080'

const statusTone = {
  Planning: 'orange',
  'In Progress': 'violet',
  Completed: 'green',
}

export function useProjectSocket(projects) {
  const dispatch = useDispatch()
  const socketRef = useRef(null)
  const projectsRef = useRef(projects)

  useEffect(() => {
    projectsRef.current = projects
    const socket = socketRef.current
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'projects.sync', payload: projects }))
    }
  }, [projects])

  useEffect(() => {
    let active = true
    let reconnectTimer

    function connect() {
      if (!active) return
      dispatch(connectionChanged('connecting'))
      const socket = new WebSocket(SOCKET_URL)
      socketRef.current = socket

      socket.addEventListener('open', () => {
        if (!active) return
        dispatch(connectionChanged('connected'))
        socket.send(JSON.stringify({ type: 'projects.sync', payload: projectsRef.current }))
      })

      socket.addEventListener('message', (event) => {
        try {
          const message = JSON.parse(event.data)
          if (message.type !== 'project.status.updated') return

          const { projectId, projectName, status, occurredAt } = message.payload
          dispatch(projectStatusUpdated({ id: projectId, status }))
          dispatch(activityAdded({
            project: projectName,
            action: `moved to ${status}`,
            occurredAt,
            tone: statusTone[status] ?? 'violet',
          }))
        } catch {
          // Ignore malformed mock-server messages and keep the connection alive.
        }
      })

      socket.addEventListener('close', () => {
        if (!active) return
        dispatch(connectionChanged('reconnecting'))
        reconnectTimer = window.setTimeout(connect, 2500)
      })

      socket.addEventListener('error', () => socket.close())
    }

    connect()

    return () => {
      active = false
      window.clearTimeout(reconnectTimer)
      socketRef.current?.close()
    }
  }, [dispatch])
}

