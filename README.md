# ProjectDesk

ProjectDesk is a small project management dashboard built for the Ywork.ai Frontend Developer Trainee screening assignment. I kept the scope focused on the requested features: project CRUD, Redux state management, search and filtering, persistence, and simulated real-time status updates through an actual WebSocket connection.

## What it includes

- Create, edit and delete projects
- Project name, status and creation date
- Inline form validation and delete confirmation
- Search by project name or description
- Filter by project status
- Useful empty and no-result states
- Redux Toolkit for project and real-time state
- Browser persistence using `localStorage`
- A lightweight Node WebSocket server that changes project statuses
- Connection, reconnection and offline indicators
- Recent activity generated from real application and WebSocket events
- Responsive desktop and mobile layouts
- Keyboard-friendly dialogs and accessible status announcements

## Technology used

- React 19
- Vite
- Redux Toolkit and React Redux
- `ws` for the local WebSocket server
- CSS without a component framework
- Node's built-in test runner

## Running the complete project

You need Node.js 20 or newer.

```bash
git clone https://github.com/CRAFTYPROGRAMMER826/ywork-test.git
cd ywork-test
npm install
npm run dev:full
```

Open the URL shown by Vite, normally `http://localhost:5173`.

`npm run dev:full` starts both parts of the project:

- Vite frontend on port `5173`
- Mock WebSocket server on port `8080`

If you want to run them separately:

```bash
npm run server
npm run dev
```

The WebSocket address defaults to `ws://localhost:8080`. It can be changed with `VITE_WS_URL`; see `.env.example`.

## Checks

```bash
npm test
npm run build
```

The tests cover the project reducers, real-time status updates, connection state and recent-activity limit.

## How it works

Project data lives in the Redux `projects` slice. Redux actions handle create, update, delete and status changes. The store saves project data to `localStorage`, so changes remain after a refresh.

The browser connects to the lightweight server in `server/websocketServer.js`. It sends the current projects to the server, which periodically selects one and sends back a simulated status change. The client validates the message, updates the matching project through Redux and adds the event to recent activity. If the server stops, the UI shows a reconnecting state and retries automatically.

The WebSocket server is intentionally a mock. A production system would authenticate connections, store data in a database and receive status changes from real backend work rather than a random simulator.

## Project structure

```text
server/
  dev.js                 Starts the frontend and WebSocket server together
  websocketServer.js     Lightweight real-time simulation server
src/
  hooks/
    useProjectSocket.js  WebSocket lifecycle and Redux events
  store/
    index.js             Redux store and persistence
    projectsSlice.js     Project CRUD and status state
    realtimeSlice.js     Connection and activity state
  App.jsx                Dashboard interface and interactions
  styles.css             Responsive styling
tests/
  store.test.js          Reducer and real-time state tests
```

## Design decisions

I used Redux Toolkit because the assignment specifically asked for Redux and the project has state coming from forms, persistence and WebSocket events. I avoided adding a backend database because the brief allowed mock data and did not require a production backend.

Search and filters stay as local UI state because they only control what is displayed. Project data and real-time events use Redux because multiple parts of the dashboard depend on them.

## Limitations

- The WebSocket simulator runs locally and is not a production backend.
- Projects are stored per browser rather than in a shared database.
- Recent activity is kept in memory and resets when the page reloads.
- The current tests focus on state behaviour; broader component and end-to-end coverage would be the next step.

## AI assistance

I used AI assistance while building this assignment, mainly for implementation support, debugging and reviewing the UI. I kept the project intentionally small, tested the main workflows myself, and documented the architecture and limitations honestly instead of presenting it as production software.
