const projects = [
  {
    id: 1,
    name: 'Marketing website',
    description: 'Refresh the main site before the product launch.',
    status: 'In Progress',
    date: '28 Nov 2026',
    accent: 'violet',
    initials: 'MW',
  },
  {
    id: 2,
    name: 'Mobile app research',
    description: 'Interview users and document the first release scope.',
    status: 'Planning',
    date: '26 Nov 2026',
    accent: 'orange',
    initials: 'MR',
  },
  {
    id: 3,
    name: 'Client portal',
    description: 'Build the dashboard for client reports and billing.',
    status: 'Completed',
    date: '19 Nov 2026',
    accent: 'green',
    initials: 'CP',
  },
]

const activities = [
  { project: 'Marketing website', action: 'moved to In Progress', time: 'Just now', tone: 'violet' },
  { project: 'Client portal', action: 'marked as Completed', time: '12 min ago', tone: 'green' },
  { project: 'Mobile app research', action: 'was created', time: '2 hours ago', tone: 'orange' },
]

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
    folder: <><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v7A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5z"/></>,
    activity: <><path d="M3 12h4l2.5-7 5 14 2.5-7h4"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    chevron: <><path d="m9 18 6-6-6-6"/></>,
    dots: <><circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function Sidebar() {
  return (
    <aside className="sidebar">
      <a className="brand" href="#top" aria-label="ProjectDesk home">
        <span className="brand-mark"><span /></span>
        <span>ProjectDesk</span>
      </a>

      <nav className="primary-nav" aria-label="Main navigation">
        <a className="nav-link active" href="#top"><Icon name="grid" /> Overview</a>
        <a className="nav-link" href="#projects"><Icon name="folder" /> Projects <span className="nav-count">3</span></a>
        <a className="nav-link" href="#activity"><Icon name="activity" /> Activity</a>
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

function ProjectCard({ project }) {
  return (
    <article className="project-card">
      <div className="project-card-top">
        <span className={`project-logo ${project.accent}`}>{project.initials}</span>
        <button className="icon-button" type="button" aria-label={`More options for ${project.name}`}><Icon name="dots" /></button>
      </div>
      <div className="project-copy">
        <h3>{project.name}</h3>
        <p>{project.description}</p>
      </div>
      <div className="project-meta">
        <span className={`status ${project.accent}`}><i />{project.status}</span>
        <time dateTime="2026-11-28">{project.date}</time>
      </div>
    </article>
  )
}

function ActivityPanel() {
  return (
    <section className="activity-panel" id="activity" aria-labelledby="activity-title">
      <div className="section-heading compact">
        <div><span className="eyebrow">Live workspace</span><h2 id="activity-title">Recent activity</h2></div>
        <span className="connection"><i /> Live</span>
      </div>
      <ol className="activity-list">
        {activities.map((item) => (
          <li key={`${item.project}-${item.time}`}>
            <span className={`activity-dot ${item.tone}`} />
            <p><strong>{item.project}</strong> {item.action}<time>{item.time}</time></p>
          </li>
        ))}
      </ol>
      <button className="text-button" type="button">View all activity <Icon name="chevron" size={15} /></button>
    </section>
  )
}

export default function App() {
  return (
    <div className="app-shell" id="top">
      <Sidebar />
      <main className="main-content">
        <header className="mobile-header">
          <a className="brand" href="#top"><span className="brand-mark"><span /></span><span>ProjectDesk</span></a>
          <button className="icon-button menu-button" type="button" aria-label="Open navigation"><Icon name="menu" /></button>
        </header>

        <section className="page-header">
          <div><span className="eyebrow">Wednesday, 2 December</span><h1>Good evening, Om</h1><p>Here’s what is happening with your projects today.</p></div>
          <button className="primary-button" type="button"><Icon name="plus" size={17} /> New project</button>
        </section>

        <section className="stats-grid" aria-label="Project summary">
          <StatCard label="Total projects" value="3" helper="in this workspace" tone="violet" icon="folder" />
          <StatCard label="In progress" value="1" helper="currently active" tone="blue" icon="activity" />
          <StatCard label="Completed" value="1" helper="project delivered" tone="green" icon="grid" />
        </section>

        <div className="content-grid">
          <section className="projects-section" id="projects" aria-labelledby="projects-title">
            <div className="section-heading">
              <div><span className="eyebrow">Your work</span><h2 id="projects-title">Projects</h2></div>
              <div className="project-tools">
                <label className="search-field"><Icon name="search" size={17} /><span className="sr-only">Search projects</span><input type="search" placeholder="Search projects" /></label>
                <select aria-label="Filter projects by status" defaultValue="all"><option value="all">All status</option></select>
              </div>
            </div>
            <div className="project-grid">
              {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
            </div>
          </section>
          <ActivityPanel />
        </div>
      </main>
    </div>
  )
}

