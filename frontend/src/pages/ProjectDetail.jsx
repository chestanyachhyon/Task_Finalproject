import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/client'
import KanbanBoard from '../components/KanbanBoard'
import TaskModal from '../components/TaskModal'
import toast from 'react-hot-toast'

export default function ProjectDetail() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(false)
  const [memberEmail, setMemberEmail] = useState('')

  function load() {
    api.get(`/projects/${id}`).then(r => setProject(r.data))
    api.get(`/projects/${id}/tasks`).then(r => setTasks(r.data))
  }
  useEffect(() => { load() }, [id])

  async function addMember(e) {
    e.preventDefault()
    try {
      await api.post(`/projects/${id}/members`, { email: memberEmail })
      toast.success('Member added'); setMemberEmail('')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed')
    }
  }

  if (!project) return <div>Loading…</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <div className="text-xs text-slate-500 font-mono">{project.key}</div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          {project.description && <p className="text-slate-600">{project.description}</p>}
        </div>
        <button className="btn-primary" onClick={() => setCreating(true)}>+ New Task</button>
      </div>

      <form onSubmit={addMember} className="flex gap-2">
        <input className="input max-w-xs" placeholder="Invite member by email"
               value={memberEmail} onChange={e => setMemberEmail(e.target.value)} />
        <button className="btn-secondary">Add</button>
      </form>

      <KanbanBoard tasks={tasks} onChange={load} onOpenTask={setEditing} />

      {(editing || creating) && (
        <TaskModal task={editing} projectId={id}
                   onClose={() => { setEditing(null); setCreating(false) }}
                   onSaved={load} />
      )}
    </div>
  )
}
