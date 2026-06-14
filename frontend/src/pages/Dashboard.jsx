import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import TaskCharts, { personalStatusCounts, projectStatusCounts } from '../components/TaskCharts'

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

  const today = personal.filter(p => p.dueDate === new Date().toISOString().slice(0, 10))
  const overdue = personal.filter(p =>
    p.dueDate && p.dueDate < new Date().toISOString().slice(0, 10) && p.status !== 'DONE')

  const projectStats = projectStatusCounts(allProjectTasks)
  const personalStats = personalStatusCounts(personal)
  const hasPersonalPin = !!sessionStorage.getItem('th_personal_pin')

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="text-sm text-slate-500">Projects</div>
          <div className="text-3xl font-bold mt-1">{projects.length}</div>
        </div>
        <div className="card">
          <div className="text-sm text-slate-500">Project tasks</div>
          <div className="text-3xl font-bold mt-1">{allProjectTasks.length}</div>
        </div>
        <div className="card">
          <div className="text-sm text-slate-500">Overdue personal</div>
          <div className="text-3xl font-bold mt-1 text-red-600">{overdue.length}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {!loadingCharts && (
          <TaskCharts
            title="All project tasks — status"
            segments={projectStats}
          />
        )}
        {hasPersonalPin ? (
          <TaskCharts title="Personal tasks — status" segments={personalStats} />
        ) : (
          <div className="card flex flex-col justify-center items-center text-center p-8">
            <p className="text-slate-600 text-sm">
              Unlock <Link to="/personal" className="text-brand-600 hover:underline">Personal Tasks</Link> with your PIN to see personal task charts.
            </p>
          </div>
        )}
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-2">Your projects</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {projects.slice(0, 6).map(p => (
            <Link key={p.id} to={`/projects/${p.id}`} className="card hover:shadow-md block">
              <div className="text-xs text-slate-500">{p.key}</div>
              <div className="text-lg font-semibold">{p.name}</div>
              {p.description && <div className="text-sm text-slate-600 mt-1 line-clamp-2">{p.description}</div>}
            </Link>
          ))}
          {projects.length === 0 && (
            <div className="text-sm text-slate-500">
              No projects yet — <Link to="/projects" className="text-brand-600">create one</Link>.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
