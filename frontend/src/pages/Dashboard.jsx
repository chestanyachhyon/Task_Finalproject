import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

export default function Dashboard() {
  const [projects, setProjects] = useState([])
  const [personal, setPersonal] = useState([])

  useEffect(() => {
    api.get('/projects').then(r => setProjects(r.data))
    api.get('/personal-tasks').then(r => setPersonal(r.data))
  }, [])

  const today = personal.filter(p => p.dueDate === new Date().toISOString().slice(0, 10))
  const overdue = personal.filter(p =>
    p.dueDate && p.dueDate < new Date().toISOString().slice(0, 10) && p.status !== 'DONE')

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="text-sm text-slate-500">Projects</div>
          <div className="text-3xl font-bold mt-1">{projects.length}</div>
        </div>
        <div className="card">
          <div className="text-sm text-slate-500">Personal tasks today</div>
          <div className="text-3xl font-bold mt-1">{today.length}</div>
        </div>
        <div className="card">
          <div className="text-sm text-slate-500">Overdue</div>
          <div className="text-3xl font-bold mt-1 text-red-600">{overdue.length}</div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-2">Your projects</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {projects.slice(0, 6).map(p => (
            <Link key={p.id} to={`/projects/${p.id}`} className="card hover:shadow-md">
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
