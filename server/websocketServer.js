import { WebSocket, WebSocketServer } from 'ws'

const port = Number(process.env.WS_PORT || 8080)
const statuses = ['Planning', 'In Progress', 'Completed']
const clients = new Map()

const server = new WebSocketServer({ port })

function send(socket, payload) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload))
  }
}

function sendStatusUpdate(socket) {
  const projects = clients.get(socket) ?? []
  if (!projects.length) return

  const project = projects[Math.floor(Math.random() * projects.length)]
  const availableStatuses = statuses.filter((status) => status !== project.status)
  const status = availableStatuses[Math.floor(Math.random() * availableStatuses.length)]

  send(socket, {
    type: 'project.status.updated',
    payload: {
      projectId: project.id,
      projectName: project.name,
      status,
      occurredAt: new Date().toISOString(),
    },
  })
}

server.on('connection', (socket) => {
  clients.set(socket, [])
  send(socket, { type: 'connection.ready' })

  const firstUpdate = setTimeout(() => sendStatusUpdate(socket), 4000)
  const updateInterval = setInterval(() => sendStatusUpdate(socket), 12000)

  socket.on('message', (rawMessage) => {
    try {
      const message = JSON.parse(rawMessage.toString())
      if (message.type === 'projects.sync' && Array.isArray(message.payload)) {
        clients.set(socket, message.payload)
      }
    } catch {
      send(socket, { type: 'message.invalid' })
    }
  })

  socket.on('close', () => {
    clearTimeout(firstUpdate)
    clearInterval(updateInterval)
    clients.delete(socket)
  })
})

server.on('listening', () => {
  console.log(`ProjectDesk WebSocket server running on ws://localhost:${port}`)
})

function shutdown() {
  for (const socket of clients.keys()) socket.close()
  server.close(() => process.exit(0))
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

