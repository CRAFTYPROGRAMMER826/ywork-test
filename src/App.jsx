import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  PROJECT_STATUSES,
  projectAdded,
  projectDeleted,
  projectUpdated,
} from './store/projectsSlice.js'
import { useProjectSocket } from './hooks/useProjectSocket.js'
import { activityAdded } from './store/realtimeSlice.js'

const statusTone = {
  Planning: 'orange',
  'In Progress': 'violet',
  Completed: 'green',
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

function formatDate(date) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date))
}

function getTodayLabel() {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatActivityTime(date) {
  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 1000))
  if (elapsedSeconds < 60) return 'Just now'
  const elapsedMinutes = Math.floor(elapsedSeconds / 60)
  if (elapsedMinutes < 60) return `${elapsedMinutes} min ago`
  const elapsedHours = Math.floor(elapsedMinutes / 60)
  return `${elapsedHours} hr ago`
}

function useDialog(onClose) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])
}

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
    folder: <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v7A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5z"/>,
    activity: <path d="M3 12h4l2.5-7 5 14 2.5-7h4"/>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    dots: <><circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/></>,
    menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></>,
    trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/></>,
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function Sidebar({ isOpen, onClose, projectCount }) {
  return (
    <aside className={`sidebar ${isOpen ? 'mobile-open' : ''}`} aria-label="Workspace navigation">
      <a className="brand" href="#top" aria-label="ProjectDesk home">
        <span className="brand-mark"><span /></span>
        <span>ProjectDesk</span>
      </a>
      <button className="icon-button sidebar-close" type="button" aria-label="Close navigation" onClick={onClose}><Icon name="close" /></button>

      <nav className="primary-nav" aria-label="Main navigation">
        <a className="nav-link active" href="#top" onClick={onClose}><Icon name="grid" /> Overview</a>
        <a className="nav-link" href="#projects" onClick={onClose}><Icon name="folder" /> Projects <span className="nav-count">{projectCount}</span></a>
        <a className="nav-link" href="#activity" onClick={onClose}><Icon name="activity" /> Activity</a>
      </nav>

      <div className="sidebar-footer">
        <a className="nav-link" href="#settings"><Icon name="settings" /> Settings</a>
        <div className="profile-card">
          <span className="avatar">OM</span>
          <span className="profile-copy"><strong>Om</strong><small>Workspace owner</small></span>
          <Icon name="chevron" size={16} />
        </div>
      </div>
    </aside>
  )
}

function StatCard({ label, value, helper, tone, icon }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon name={icon} size={20} /></div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        <span>{helper}</span>
      </div>
    </article>
  )
}

function ProjectCard({ project, onEdit, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const tone = statusTone[project.status] ?? 'violet'

  function handleEdit() {
    setMenuOpen(false)
    onEdit(project)
  }

  function handleDelete() {
    setMenuOpen(false)
    onDelete(project)
  }

  return (
    <article className="project-card">
      <div className="project-card-top">
        <span className={`project-logo ${tone}`}>{getInitials(project.name)}</span>
        <div className="project-actions">
          <button
            className="icon-button"
            type="button"
            aria-label={`Actions for ${project.name}`}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name="dots" />
          </button>
          {menuOpen && (
            <div className="action-menu">
              <button type="button" onClick={handleEdit}><Icon name="edit" size={15} /> Edit project</button>
              <button className="danger-action" type="button" onClick={handleDelete}><Icon name="trash" size={15} /> Delete project</button>
            </div>
          )}
        </div>
      </div>
      <div className="project-copy">
        <h3>{project.name}</h3>
        <p>{project.description || 'No description added.'}</p>
      </div>
      <div className="project-meta">
        <span className={`status ${tone}`}><i />{project.status}</span>
        <time dateTime={project.createdAt}>{formatDate(project.createdAt)}</time>
      </div>
    </article>
  )
}

function ActivityPanel({ activities, connectionStatus }) {
  const connectionLabels = {
    connected: 'Connected',
    connecting: 'Connecting',
    reconnecting: 'Reconnecting',
    disconnected: 'Offline',
  }

  return (
    <section className="activity-panel" id="activity" aria-labelledby="activity-title">
      <div className="section-heading compact">
        <div><span className="eyebrow">Real-time updates</span><h2 id="activity-title">Recent activity</h2></div>
        <span className={`connection ${connectionStatus}`} role="status"><i /> {connectionLabels[connectionStatus]}</span>
      </div>
      {activities.length ? (
        <ol className="activity-list">
          {activities.slice(0, 5).map((item) => (
            <li key={item.id}>
              <span className={`activity-dot ${item.tone}`} />
              <p><strong>{item.project}</strong> {item.action}<time dateTime={item.occurredAt}>{formatActivityTime(item.occurredAt)}</time></p>
            </li>
          ))}
        </ol>
      ) : (
        <div className="activity-empty">
          <Icon name="activity" size={19} />
          <p>Project changes will appear here.</p>
        </div>
      )}
    </section>
  )
}

function validateProject(values) {
  const errors = {}
  const name = values.name.trim()

  if (!name) errors.name = 'Project name is required.'
  else if (name.length < 3) errors.name = 'Use at least 3 characters.'
  else if (name.length > 60) errors.name = 'Keep the name under 60 characters.'

  if (values.description.trim().length > 160) {
    errors.description = 'Keep the description under 160 characters.'
  }

  if (!PROJECT_STATUSES.includes(values.status)) {
    errors.status = 'Choose a valid project status.'
  }

  return errors
}

function ProjectModal({ project, onClose, onSave }) {
  const [values, setValues] = useState({
    name: project?.name ?? '',
    description: project?.description ?? '',
    status: project?.status ?? 'Planning',
  })
  const [errors, setErrors] = useState({})
  const isEditing = Boolean(project)
  useDialog(onClose)

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const validationErrors = validateProject(values)

    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors)
      return
    }

    onSave(values)
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
        <div className="modal-header">
          <div>
            <span className="eyebrow">{isEditing ? 'Update details' : 'Start something new'}</span>
            <h2 id="project-modal-title">{isEditing ? 'Edit project' : 'Create project'}</h2>
          </div>
          <button className="icon-button" type="button" aria-label="Close project form" onClick={onClose}><Icon name="close" /></button>
        </div>

        <form className="project-form" onSubmit={handleSubmit} noValidate>
          <label className="form-field">
            <span>Project name <b aria-hidden="true">*</b></span>
            <input
              autoFocus
              name="name"
              value={values.name}
              onChange={updateField}
              maxLength="60"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'name-error' : undefined}
              placeholder="For example, Customer dashboard"
            />
            {errors.name && <small className="field-error" id="name-error">{errors.name}</small>}
          </label>

          <label className="form-field">
            <span>Description <em>{values.description.length}/160</em></span>
            <textarea
              name="description"
              value={values.description}
              onChange={updateField}
              maxLength="160"
              rows="4"
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'description-error' : undefined}
              placeholder="What is this project about?"
            />
            {errors.description && <small className="field-error" id="description-error">{errors.description}</small>}
          </label>

          <label className="form-field">
            <span>Status</span>
            <select name="status" value={values.status} onChange={updateField} aria-invalid={Boolean(errors.status)}>
              {PROJECT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
            {errors.status && <small className="field-error">{errors.status}</small>}
          </label>

          <div className="modal-actions">
            <button className="secondary-button" type="button" onClick={onClose}>Cancel</button>
            <button className="primary-button" type="submit">{isEditing ? 'Save changes' : 'Create project'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

function DeleteDialog({ project, onCancel, onConfirm }) {
  useDialog(onCancel)

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <section className="modal-card delete-card" role="alertdialog" aria-modal="true" aria-labelledby="delete-title" aria-describedby="delete-description">
        <span className="delete-icon"><Icon name="trash" size={20} /></span>
        <h2 id="delete-title">Delete this project?</h2>
        <p id="delete-description"><strong>{project.name}</strong> will be removed from your workspace. This action cannot be undone.</p>
        <div className="modal-actions">
          <button className="secondary-button" type="button" onClick={onCancel}>Keep project</button>
          <button className="danger-button" type="button" onClick={onConfirm}>Delete project</button>
        </div>
      </section>
    </div>
  )
}

function EmptyProjects({ hasProjects, onClear, onCreate }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon name={hasProjects ? 'search' : 'folder'} size={23} /></span>
      <h3>{hasProjects ? 'No matching projects' : 'No projects yet'}</h3>
      <p>
        {hasProjects
          ? 'Try another search or clear the active filters.'
          : 'Create your first project to start organising the work.'}
      </p>
      <button className={hasProjects ? 'secondary-button' : 'primary-button'} type="button" onClick={hasProjects ? onClear : onCreate}>
        {hasProjects ? 'Clear filters' : <><Icon name="plus" size={16} /> Create project</>}
      </button>
    </div>
  )
}

export default function App() {
  const projects = useSelector((state) => state.projects.items)
  const { activities, connectionStatus } = useSelector((state) => state.realtime)
  const dispatch = useDispatch()
  const [modal, setModal] = useState(null)
  const [projectToDelete, setProjectToDelete] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [toast, setToast] = useState(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const inProgressCount = projects.filter((project) => project.status === 'In Progress').length
  const completedCount = projects.filter((project) => project.status === 'Completed').length
  const normalizedSearch = searchQuery.trim().toLowerCase()
  const visibleProjects = projects.filter((project) => {
    const matchesSearch = !normalizedSearch
      || project.name.toLowerCase().includes(normalizedSearch)
      || project.description.toLowerCase().includes(normalizedSearch)
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter
    return matchesSearch && matchesStatus
  })
  const hasActiveFilters = Boolean(normalizedSearch) || statusFilter !== 'all'
  useProjectSocket(projects)

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  function clearFilters() {
    setSearchQuery('')
    setStatusFilter('all')
  }

  function saveProject(values) {
    if (modal?.type === 'edit') {
      dispatch(projectUpdated({ id: modal.project.id, ...values }))
      dispatch(activityAdded({ project: values.name.trim(), action: 'was updated', tone: statusTone[values.status] ?? 'violet' }))
      setToast({ message: `${values.name.trim()} was updated.`, tone: 'success' })
    } else {
      dispatch(projectAdded(values))
      dispatch(activityAdded({ project: values.name.trim(), action: 'was created', tone: statusTone[values.status] ?? 'violet' }))
      setToast({ message: `${values.name.trim()} was created.`, tone: 'success' })
    }
    setModal(null)
  }

  function confirmDelete() {
    const projectName = projectToDelete.name
    dispatch(projectDeleted(projectToDelete.id))
    dispatch(activityAdded({ project: projectName, action: 'was deleted', tone: 'orange' }))
    setProjectToDelete(null)
    setToast({ message: `${projectName} was deleted.`, tone: 'neutral' })
  }

  return (
    <div className="app-shell" id="top">
      <Sidebar isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} projectCount={projects.length} />
      {mobileNavOpen && <button className="mobile-nav-backdrop" type="button" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      <main className="main-content">
        <header className="mobile-header">
          <a className="brand" href="#top"><span className="brand-mark"><span /></span><span>ProjectDesk</span></a>
          <button className="icon-button menu-button" type="button" aria-label="Open navigation" aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen(true)}><Icon name="menu" /></button>
        </header>

        <section className="page-header">
          <div><span className="eyebrow">{getTodayLabel()}</span><h1>{getGreeting()}, Om</h1><p>Here’s what is happening with your projects today.</p></div>
          <button className="primary-button" type="button" onClick={() => setModal({ type: 'create' })}><Icon name="plus" size={17} /> New project</button>
        </section>

        <section className="stats-grid" aria-label="Project summary">
          <StatCard label="Total projects" value={projects.length} helper="in this workspace" tone="violet" icon="folder" />
          <StatCard label="In progress" value={inProgressCount} helper="currently active" tone="blue" icon="activity" />
          <StatCard label="Completed" value={completedCount} helper="projects delivered" tone="green" icon="grid" />
        </section>

        <div className="content-grid">
          <section className="projects-section" id="projects" aria-labelledby="projects-title">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Your work</span>
                <div className="title-row">
                  <h2 id="projects-title">Projects</h2>
                  <span className="result-count" aria-live="polite">{visibleProjects.length} of {projects.length}</span>
                </div>
              </div>
              <div className="project-tools">
                <label className="search-field">
                  <Icon name="search" size={17} />
                  <span className="sr-only">Search projects</span>
                  <input
                    type="search"
                    placeholder="Search projects"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                  />
                  {searchQuery && (
                    <button type="button" aria-label="Clear project search" onClick={() => setSearchQuery('')}><Icon name="close" size={14} /></button>
                  )}
                </label>
                <select aria-label="Filter projects by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                  <option value="all">All status</option>
                  {PROJECT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </div>
            </div>
            {hasActiveFilters && visibleProjects.length > 0 && (
              <div className="filter-summary">
                <span>Showing {visibleProjects.length} matching {visibleProjects.length === 1 ? 'project' : 'projects'}</span>
                <button type="button" onClick={clearFilters}>Clear filters</button>
              </div>
            )}
            {visibleProjects.length > 0 ? (
              <div className="project-grid">
                {visibleProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onEdit={(selectedProject) => setModal({ type: 'edit', project: selectedProject })}
                    onDelete={setProjectToDelete}
                  />
                ))}
              </div>
            ) : (
              <EmptyProjects
                hasProjects={projects.length > 0}
                onClear={clearFilters}
                onCreate={() => setModal({ type: 'create' })}
              />
            )}
          </section>
          <ActivityPanel activities={activities} connectionStatus={connectionStatus} />
        </div>
      </main>

      {modal && (
        <ProjectModal
          key={modal.project?.id ?? 'new-project'}
          project={modal.project}
          onClose={() => setModal(null)}
          onSave={saveProject}
        />
      )}
      {projectToDelete && (
        <DeleteDialog
          project={projectToDelete}
          onCancel={() => setProjectToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}
      {toast && (
        <div className={`toast ${toast.tone}`} role="status" aria-live="polite">
          <span className="toast-mark">✓</span>
          <span>{toast.message}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}><Icon name="close" size={15} /></button>
        </div>
      )}
    </div>
  )
}

