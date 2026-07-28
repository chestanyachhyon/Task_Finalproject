import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import KanbanBoard from '../components/KanbanBoard'
import TaskModal from '../components/TaskModal'
import TaskCharts, { projectPriorityCounts, projectStatusCounts } from '../components/TaskCharts'
import ProjectChat from '../components/ProjectChat'
import SrsTicketImport from '../components/SrsTicketImport'
import toast from 'react-hot-toast'

export default function ProjectDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [project, setProject] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [tasks, setTasks] = useState([])
  const [members, setMembers] = useState([])
  const [pendingInvites, setPendingInvites] = useState([])
  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(false)
  const [memberEmail, setMemberEmail] = useState('')
  const [inviting, setInviting] = useState(false)

  const [canManageTeam, setCanManageTeam] = useState(false)

  const isOwner = project && user && project.ownerId === user.id

  function load() {
    setLoadError('')
    api.get(`/projects/${id}`)
      .then(r => setProject(r.data))
      .catch(e => setLoadError(e.response?.data?.message || 'Could not load project'))
    api.get(`/projects/${id}/tasks`)
      .then(r => setTasks(r.data))
      .catch(e => toast.error(e.response?.data?.message || 'Could not load tasks'))
    api.get(`/projects/${id}/members`)
      .then(r => {
        setMembers(r.data.members || [])
        setPendingInvites(r.data.pendingInvites || [])
        setCanManageTeam(!!r.data.canManage)
      })
      .catch(() => {})
  }
  useEffect(() => { load() }, [id])

  async function addMember(e) {
    e.preventDefault()
    if (!memberEmail.trim()) return
    setInviting(true)
    try {
      const { data } = await api.post(`/projects/${id}/members`, { email: memberEmail.trim() })
      if (data.emailSent) {
        toast.success(data.message || 'Invite email sent — they must accept within 7 days')
      } else {
        toast.error(data.message || 'Invite saved, but the email was not sent. Check Gmail SMTP settings.', {
          duration: 10000,
        })
      }
      setMemberEmail('')
      load()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to invite')
    } finally { setInviting(false) }
  }

  async function removeMember(userId) {
    if (!window.confirm('Remove this member from the project?')) return
    try {
      await api.delete(`/projects/${id}/members/${userId}`)
      toast.success('Member removed')
      load()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not remove member')
    }
  }

  async function revokeInvite(inviteId) {
    try {
      await api.delete(`/projects/${id}/invites/${inviteId}`)
      toast.success('Invite cancelled')
      load()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not cancel invite')
    }
  }

  if (loadError) {
    return (
      <div className="space-y-3">
        <p className="text-red-600">{loadError}</p>
        <p className="text-sm text-slate-600">
          If you were invited, accept the invite first from{' '}
          <Link to="/invites" className="text-brand-600 hover:underline">Invites</Link>.
        </p>
        <Link to="/projects" className="text-brand-600 hover:underline">← Back to projects</Link>
      </div>
    )
  }

  if (!project) return <div className="text-slate-500">Loading…</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start gap-4">
        <div>
          <Link to="/projects" className="text-sm text-brand-600 hover:underline">← All projects</Link>
          <div className="text-xs text-slate-500 font-mono mt-1">{project.key}</div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          {project.description && <p className="text-slate-600">{project.description}</p>}
        </div>
        <button className="btn-primary shrink-0" data-testid="new-task-button" onClick={() => setCreating(true)}>+ New Task</button>
      </div>

      {canManageTeam && (
      <div className="card space-y-4 border-brand-200 bg-brand-50/30">
        <div>
          <h2 className="font-semibold text-lg">Team members</h2>
          <p className="text-sm text-slate-600">
            Invited users receive an email and must accept within 7 days before they can see tasks.
          </p>
        </div>

        <ul className="divide-y divide-slate-100 bg-white rounded-lg border border-slate-100">
          {members.map(m => (
            <li key={m.userId} className="py-2 px-3 flex items-center justify-between gap-3">
              <div>
                <div className="font-medium">{m.name || m.email}</div>
                <div className="text-xs text-slate-500">{m.email}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`badge ${m.role === 'OWNER' ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-700'}`}>
                  {m.role}
                </span>
                {isOwner && m.role !== 'OWNER' && (
                  <button
                    type="button"
                    className="text-xs text-red-600 hover:underline"
                    onClick={() => removeMember(m.userId)}
                  >
                    Remove
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>

        {pendingInvites.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-slate-600 mb-2">Pending invites</h3>
            <ul className="space-y-2">
              {pendingInvites.map(inv => (
                <li key={inv.id} className="text-sm flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                  <div>
                    <span className="font-medium">{inv.email}</span>
                    <span className="text-xs text-slate-500 ml-2">
                      invited by {inv.invitedByName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="badge bg-amber-100 text-amber-800">
                      PENDING · {inv.daysLeft}d left
                    </span>
                    {isOwner && (
                      <button
                        type="button"
                        className="text-xs text-red-600 hover:underline"
                        onClick={() => revokeInvite(inv.id)}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {isOwner && (
          <form onSubmit={addMember} className="flex flex-wrap gap-2 items-end pt-2 border-t border-slate-200">
            <div className="flex-1 min-w-[220px]">
              <label className="label">Invite by email</label>
              <input type="email" className="input" placeholder="teammate@example.com"
                     data-testid="invite-email-input"
                     value={memberEmail} onChange={e => setMemberEmail(e.target.value)} required />
            </div>
            <button type="submit" disabled={inviting} data-testid="send-invite-button" className="btn-primary">
              {inviting ? '…' : 'Send invite'}
            </button>
          </form>
        )}
      </div>
      )}

      <SrsTicketImport projectId={id} onImported={load} />

      <TaskCharts
        title="Task overview"
        segments={projectStatusCounts(tasks)}
        showPriority
        prioritySegments={projectPriorityCounts(tasks)}
      />

      <KanbanBoard tasks={tasks} onChange={load} onOpenTask={setEditing} />

      <ProjectChat projectId={id} />

      {(editing || creating) && (
        <TaskModal task={editing} projectId={id}
                   onClose={() => { setEditing(null); setCreating(false) }}
                   onSaved={load} />
      )}
    </div>
  )
}
