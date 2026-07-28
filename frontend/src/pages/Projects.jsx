import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import toast from 'react-hot-toast'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ key: '', name: '', description: '' })
  const [loading, setLoading] = useState(true)

  function load() {
    setLoading(true)
    api.get('/projects')
      .then(r => setProjects(r.data))
      .catch(e => toast.error(e.response?.data?.message || 'Could not load projects'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  async function create(e) {
    e.preventDefault()
    try {
      await api.post('/projects', form)
      toast.success('Project created')
      setShowCreate(false)
      setForm({ key: '', name: '', description: '' })
      load()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed')
    }
  }

  return (
    <div className="page-shell">
      <PageHeader
        title="Projects"
        subtitle="Manage team workspaces and Kanban boards"
        action={
          <button className="btn-primary" data-testid="new-project-button" onClick={() => setShowCreate(true)}>+ New Project</button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="card h-36 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map(p => (
            <Link key={p.id} to={`/projects/${p.id}`} className="card-hover block group">
              <div className="flex items-start justify-between gap-2">
                <div className="text-xs font-mono text-brand-600 font-bold bg-brand-50 px-2 py-1 rounded-lg">
                  {p.key}
                </div>
              </div>
              <div className="text-lg font-semibold mt-3 group-hover:text-brand-700 transition">{p.name}</div>
              {p.description && (
                <div className="text-sm text-slate-500 mt-2 line-clamp-2">{p.description}</div>
              )}
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                <span className="text-xs text-slate-400">Owner: {p.ownerName}</span>
                <span className="text-xs text-brand-600 font-medium">Open →</span>
              </div>
            </Link>
          ))}
          {projects.length === 0 && (
            <div className="empty-state col-span-full">
              <div className="text-4xl mb-3">📁</div>
              <p>No projects yet. Create one to get started.</p>
              <button className="btn-primary mt-4" onClick={() => setShowCreate(true)}>+ New Project</button>
            </div>
          )}
        </div>
      )}

      {showCreate && (
        <Modal
          title="New Project"
          onClose={() => setShowCreate(false)}
          footer={
            <>
              <button type="button" className="btn-secondary" onClick={() => setShowCreate(false)}>
                Cancel
              </button>
              <button type="submit" form="create-project-form" data-testid="create-project-submit" className="btn-primary">Create</button>
            </>
          }
        >
          <form id="create-project-form" onSubmit={create} className="space-y-4">
            <div>
              <label className="label">Key (e.g. SHOP)</label>
              <input
                data-testid="project-key-input"
                className="input font-mono uppercase"
                value={form.key}
                onChange={e => setForm({ ...form, key: e.target.value.toUpperCase() })}
                required
                maxLength={16}
                placeholder="DEMO"
              />
            </div>
            <div>
              <label className="label">Name</label>
              <input
                data-testid="project-name-input"
                className="input"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
                placeholder="My Project"
              />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                className="input resize-none"
                rows="3"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="What is this project about?"
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
