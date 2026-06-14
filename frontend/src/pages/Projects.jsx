import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import toast from 'react-hot-toast'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ key: '', name: '', description: '' })

  function load() {
    api.get('/projects')
      .then(r => setProjects(r.data))
      .catch(e => toast.error(e.response?.data?.message || 'Could not load projects'))
  }
  useEffect(load, [])

  async function create(e) {
    e.preventDefault()
    try {
      await api.post('/projects', form)
      toast.success('Project created')
      setShowCreate(false); setForm({ key: '', name: '', description: '' }); load()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Projects</h1>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>+ New Project</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {projects.map(p => (
          <Link key={p.id} to={`/projects/${p.id}`} className="card hover:shadow-md block">
            <div className="text-xs text-slate-500 font-mono">{p.key}</div>
            <div className="text-lg font-semibold">{p.name}</div>
            {p.description && <div className="text-sm text-slate-600 mt-1">{p.description}</div>}
            <div className="text-xs text-slate-400 mt-2">Owner: {p.ownerName}</div>
            <div className="text-xs text-brand-600 mt-2">Open project → invite team members</div>
          </Link>
        ))}
        {projects.length === 0 && <div className="text-slate-500">No projects yet.</div>}
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-40">
          <form onSubmit={create} className="bg-white rounded-lg p-6 w-full max-w-md space-y-3">
            <h2 className="text-lg font-semibold">New Project</h2>
            <div>
              <label className="label">Key (e.g. SHOP)</label>
              <input className="input" value={form.key}
                     onChange={e => setForm({...form, key: e.target.value.toUpperCase()})}
                     required maxLength={16}/>
            </div>
            <div>
              <label className="label">Name</label>
              <input className="input" value={form.name}
                     onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="input" rows="3" value={form.description}
                        onChange={e => setForm({...form, description: e.target.value})}/>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn-secondary"
                      onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="submit" className="btn-primary">Create</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
