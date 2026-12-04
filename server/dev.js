import { spawn } from 'node:child_process'

const processes = [
  spawn(process.execPath, ['server/websocketServer.js'], { stdio: 'inherit' }),
  spawn('npm', ['run', 'dev'], { stdio: 'inherit' }),
]

let shuttingDown = false

function shutdown(exitCode = 0) {
  if (shuttingDown) return
  shuttingDown = true
  for (const child of processes) child.kill('SIGTERM')
  process.exit(exitCode)
}

for (const child of processes) {
  child.on('exit', (code) => {
    if (!shuttingDown && code) shutdown(code)
  })
}

process.on('SIGINT', () => shutdown())
process.on('SIGTERM', () => shutdown())

