import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import TaskCharts, { personalStatusCounts, projectStatusCounts } from '../components/TaskCharts'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'

export default function Dashboard() {
  const [projects, setProjects] = useState([])
  const [personal, setPersonal] = useState([])
  const [allProjectTasks, setAllProjectTasks] = useState([])
  const [loadingCharts, setLoadingCharts] = useState(true)

  useEffect(() => {
    async function load() {
      setLoadingCharts(true)
      try {
        const { data: projs } = await api.get('/projects')
        setProjects(projs)
        const taskLists = await Promise.all(
          projs.map(p => api.get(`/projects/${p.id}/tasks`).then(r => r.data).catch(() => []))
        )
        setAllProjectTasks(taskLists.flat())
      } catch {
        setAllProjectTasks([])
      } finally {
        setLoadingCharts(false)
      }

      if (sessionStorage.getItem('th_personal_pin')) {
        api.get('/personal-tasks').then(r => setPersonal(r.data)).catch(() => setPersonal([]))
      }
    }
    load()
  }, [])

  const overdue = personal.filter(p =>
    p.dueDate && p.dueDate < new Date().toISOString().slice(0, 10) && p.status !== 'DONE')

  const projectStats = projectStatusCounts(allProjectTasks)
  const personalStats = personalStatusCounts(personal)
  const hasPersonalPin = !!sessionStorage.getItem('th_personal_pin')
  const doneTasks = allProjectTasks.filter(t => t.status === 'DONE').length

  return (
    <div className="page-shell">
      <PageHeader
        title="Dashboard"
        subtitle="Your team overview at a glance"
        action={
          <Link to="/projects" className="btn-primary">+ New Project</Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Projects"
          value={projects.length}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
          }
        />
        <StatCard
          label="Total tasks"
          value={allProjectTasks.length}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <StatCard
          label="Completed"
          value={doneTasks}
          accent="text-emerald-600"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Overdue personal"
          value={overdue.length}
          accent={overdue.length > 0 ? 'text-red-600' : 'text-slate-900'}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {!loadingCharts && (
          <TaskCharts title="All project tasks — status" segments={projectStats} />
        )}
        {hasPersonalPin ? (
          <TaskCharts title="Personal tasks — status" segments={personalStats} />
        ) : (
          <div className="card flex flex-col justify-center items-center text-center p-10">
            <div className="w-12 h-12 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center mb-3 text-xl">🔒</div>
            <p className="text-slate-600 text-sm max-w-xs">
              Unlock <Link to="/personal" className="text-brand-600 hover:underline font-medium">Personal Tasks</Link> with your PIN to see personal charts here.
            </p>
          </div>
        )}
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4 text-slate-900">Your projects</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.slice(0, 6).map(p => (
            <Link key={p.id} to={`/projects/${p.id}`} className="card-hover block group">
              <div className="text-xs font-mono text-brand-600 font-semibold">{p.key}</div>
              <div className="text-lg font-semibold mt-1 group-hover:text-brand-700 transition">{p.name}</div>
              {p.description && (
                <div className="text-sm text-slate-500 mt-2 line-clamp-2">{p.description}</div>
              )}
              <div className="text-xs text-brand-500 mt-3 font-medium">Open board →</div>
            </Link>
          ))}
          {projects.length === 0 && (
            <div className="empty-state col-span-full">
              <p>No projects yet.</p>
              <Link to="/projects" className="btn-primary mt-4 inline-flex">Create your first project</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
