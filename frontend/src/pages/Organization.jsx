import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import toast from 'react-hot-toast'

const ROLES = ['MEMBER', 'TEAM_LEAD', 'ADMIN']
const WORK_STATUS = ['TODO', 'IN_PROGRESS', 'DONE']

export default function OrganizationPanel() {
  const { user } = useAuth()
  const isOwner = user?.canAccessOrganization
  const isLead = user?.orgRole === 'TEAM_LEAD' || user?.orgRole === 'ADMIN'
  const canManage = isOwner || isLead

  const [overview, setOverview] = useState(null)
  const [members, setMembers] = useState([])
  const [work, setWork] = useState([])
  const [leaves, setLeaves] = useState([])
  const [progress, setProgress] = useState([])
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('overview')
  const [busy, setBusy] = useState(false)

  // forms
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [workTitle, setWorkTitle] = useState('')
  const [workDesc, setWorkDesc] = useState('')
  const [workAssignee, setWorkAssignee] = useState('')
  const [workDue, setWorkDue] = useState('')
  const [leaveStart, setLeaveStart] = useState('')
  const [leaveEnd, setLeaveEnd] = useState('')
  const [leaveReason, setLeaveReason] = useState('')

  function loadCore() {
    return Promise.all([
      api.get('/organization/overview').then(r => setOverview(r.data)).catch(() => {}),
      api.get('/organization/members').then(r => setMembers(r.data)).catch(() => {}),
    ])
  }

  function loadTab() {
    setLoading(true)
    setError('')
    const tasks = [loadCore()]
    if (tab === 'work') tasks.push(api.get('/organization/work').then(r => setWork(r.data)))
    if (tab === 'leave') tasks.push(api.get('/organization/leave').then(r => setLeaves(r.data)))
    if (tab === 'progress') tasks.push(api.get('/organization/progress').then(r => setProgress(r.data)))
    if (tab === 'report') tasks.push(api.get('/organization/report').then(r => setReport(r.data)))
    Promise.all(tasks)
      .catch(e => setError(e.response?.data?.message || 'Could not load'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadTab() }, [tab])

  async function addMember(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await api.post('/organization/members', { email: email.trim(), name: name.trim() || undefined })
      toast.success('Member added')
      setEmail(''); setName('')
      loadTab()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally { setBusy(false) }
  }

  async function assignTeamLead(memberId) {
    try {
      await api.post(`/organization/members/${memberId}/team-lead`)
      toast.success('Team lead assigned')
      loadTab()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  async function changeRole(memberId, role) {
    try {
      await api.patch(`/organization/members/${memberId}/role`, { role })
      toast.success('Role updated')
      loadTab()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  async function removeMember(id) {
    if (!confirm('Remove member?')) return
    try {
      await api.delete(`/organization/members/${id}`)
      toast.success('Removed')
      loadTab()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  async function createWork(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await api.post('/organization/work', {
        title: workTitle.trim(),
        description: workDesc.trim() || undefined,
        assigneeUserId: Number(workAssignee),
        dueDate: workDue || undefined,
      })
      toast.success('Work assigned')
      setWorkTitle(''); setWorkDesc(''); setWorkAssignee(''); setWorkDue('')
      loadTab()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally { setBusy(false) }
  }

  async function updateWorkProgress(id, progressPercent, status) {
    try {
      await api.patch(`/organization/work/${id}`, { progressPercent, status })
      loadTab()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  async function deleteWork(id) {
    if (!confirm('Delete assignment?')) return
    try {
      await api.delete(`/organization/work/${id}`)
      toast.success('Deleted')
      loadTab()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  async function requestLeave(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await api.post('/organization/leave', {
        startDate: leaveStart,
        endDate: leaveEnd,
        reason: leaveReason.trim(),
      })
      toast.success('Leave requested')
      setLeaveStart(''); setLeaveEnd(''); setLeaveReason('')
      loadTab()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally { setBusy(false) }
  }

  async function reviewLeave(id, approved) {
    try {
      await api.patch(`/organization/leave/${id}/review`, { approved })
      toast.success(approved ? 'Leave approved' : 'Leave rejected')
      loadTab()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  async function downloadReport() {
    try {
      const { data } = await api.get('/organization/report/download', { responseType: 'blob' })
      const url = URL.createObjectURL(new Blob([data], { type: 'text/plain' }))
      const a = document.createElement('a')
      a.href = url
      a.download = 'organization-report.txt'
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('Could not download report')
    }
  }

  if (loading && !overview) return <div className="text-slate-500">Loading…</div>
  if (error && !overview) {
    return (
      <div className="max-w-lg space-y-4">
        <h1 className="text-2xl font-bold">Organization Portal</h1>
        <div className="card text-red-700">{error}</div>
        {isOwner && <Link to="/checkout" className="btn-primary inline-block">Upgrade plan</Link>}
      </div>
    )
  }

  const org = overview?.organization
  const seatsLeft = org ? org.seatLimit - org.seatsUsed : 0
  const assignableMembers = members.filter(m => m.role !== 'OWNER')

  const tabs = ['overview', 'members', 'work', 'leave']
  if (canManage) tabs.push('progress', 'report')
  if (isOwner) tabs.push('projects')

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{org?.name || 'Organization Portal'}</h1>
        <p className="text-sm text-slate-500 mt-1">
          Your role: <strong>{user?.orgRole || 'OWNER'}</strong>
          {canManage && ' · Manage team, work, leave & reports'}
        </p>
      </div>

      {org && (
        <div className="grid sm:grid-cols-4 gap-3">
          <div className="card text-center">
            <div className="text-2xl font-bold text-brand-700">{org.seatsUsed}/{org.seatLimit}</div>
            <div className="text-xs text-slate-500">Seats</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold">{org.subscriptionPlan}</div>
            <div className="text-xs text-slate-500">Plan</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold">{overview?.projectCount ?? 0}</div>
            <div className="text-xs text-slate-500">Projects</div>
          </div>
          <div className="card text-center">
            <div className="text-2xl font-bold">{members.length}</div>
            <div className="text-xs text-slate-500">Members</div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-slate-200">
        {tabs.map(t => (
          <button key={t} type="button" onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 -mb-px ${
              tab === t ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500'
            }`}>{t}</button>
        ))}
      </div>

      {loading && <div className="text-slate-500">Loading…</div>}

      {!loading && tab === 'overview' && overview && (
        <div className="card space-y-2 text-sm text-slate-600">
          <p>Organization members: {members.length}</p>
          <p>Project members (all projects): {overview.totalProjectMembers}</p>
          <p>Pending project invites: {overview.pendingProjectInvites}</p>
          {isOwner && <Link to="/checkout" className="btn-secondary inline-block text-sm mt-2">Upgrade / renew</Link>}
        </div>
      )}

      {!loading && tab === 'members' && (
        <div className="space-y-4">
          {isOwner && (
            <div className="card">
              <h2 className="font-semibold mb-3">Add member</h2>
              <form onSubmit={addMember} className="grid sm:grid-cols-3 gap-3">
                <input className="input" type="email" placeholder="Email" value={email}
                       onChange={e => setEmail(e.target.value)} required />
                <input className="input" placeholder="Name" value={name}
                       onChange={e => setName(e.target.value)} />
                <button type="submit" disabled={busy || seatsLeft <= 0} className="btn-primary">Add</button>
              </form>
            </div>
          )}
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map(m => (
                  <tr key={m.id} className="border-b border-slate-100">
                    <td className="py-2 pr-4">{m.name || '—'}</td>
                    <td className="py-2 pr-4">{m.email}</td>
                    <td className="py-2 pr-4">
                      {canManage && m.role !== 'OWNER' ? (
                        <select className="input py-1 text-xs" value={m.role}
                          onChange={e => changeRole(m.id, e.target.value)}>
                          {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                      ) : m.role}
                    </td>
                    <td className="py-2 space-x-2">
                      {isOwner && m.role === 'MEMBER' && (
                        <button type="button" onClick={() => assignTeamLead(m.id)}
                          className="text-brand-600 text-xs hover:underline">Make team lead</button>
                      )}
                      {isOwner && m.role !== 'OWNER' && (
                        <button type="button" onClick={() => removeMember(m.id)}
                          className="text-red-600 text-xs hover:underline">Remove</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && tab === 'work' && (
        <div className="space-y-4">
          {canManage && (
            <div className="card">
              <h2 className="font-semibold mb-2">Assign work (org members only)</h2>
              <form onSubmit={createWork} className="space-y-3">
                <input className="input w-full" placeholder="Title" value={workTitle}
                       onChange={e => setWorkTitle(e.target.value)} required />
                <textarea className="input w-full" placeholder="Description" rows={2}
                          value={workDesc} onChange={e => setWorkDesc(e.target.value)} />
                <div className="grid sm:grid-cols-3 gap-3">
                  <select className="input" value={workAssignee} onChange={e => setWorkAssignee(e.target.value)} required>
                    <option value="">Assign to…</option>
                    {assignableMembers.map(m => (
                      <option key={m.userId} value={m.userId}>{m.name || m.email}</option>
                    ))}
                  </select>
                  <input type="date" className="input" value={workDue} onChange={e => setWorkDue(e.target.value)} />
                  <button type="submit" disabled={busy} className="btn-primary">Assign</button>
                </div>
              </form>
            </div>
          )}
          {work.length === 0 ? (
            <div className="card text-slate-500 text-sm">No work assignments yet.</div>
          ) : (
            <ul className="space-y-3">
              {work.map(w => (
                <li key={w.id} className="card space-y-2">
                  <div className="flex justify-between gap-2">
                    <div>
                      <div className="font-semibold">{w.title}</div>
                      <div className="text-sm text-slate-600">{w.assigneeName || w.assigneeEmail}</div>
                      {w.description && <p className="text-sm text-slate-500 mt-1">{w.description}</p>}
                    </div>
                    <span className="text-xs bg-slate-100 px-2 py-1 rounded h-fit">{w.status}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-slate-100 rounded">
                      <div className="h-full bg-brand-500 rounded" style={{ width: `${w.progressPercent}%` }} />
                    </div>
                    <span className="text-xs text-slate-500">{w.progressPercent}%</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(canManage || w.assigneeId === user?.id) && w.status !== 'DONE' && (
                      <>
                        <button type="button" className="btn-secondary text-xs py-1"
                          onClick={() => updateWorkProgress(w.id, Math.min(100, w.progressPercent + 25), 'IN_PROGRESS')}>
                          +25% progress
                        </button>
                        <button type="button" className="btn-primary text-xs py-1"
                          onClick={() => updateWorkProgress(w.id, 100, 'DONE')}>Mark done</button>
                      </>
                    )}
                    {canManage && (
                      <button type="button" className="text-red-600 text-xs hover:underline"
                        onClick={() => deleteWork(w.id)}>Delete</button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {!loading && tab === 'leave' && (
        <div className="space-y-4">
          <div className="card">
            <h2 className="font-semibold mb-2">Request leave</h2>
            <form onSubmit={requestLeave} className="grid sm:grid-cols-2 gap-3">
              <input type="date" className="input" value={leaveStart}
                     onChange={e => setLeaveStart(e.target.value)} required />
              <input type="date" className="input" value={leaveEnd}
                     onChange={e => setLeaveEnd(e.target.value)} required />
              <input className="input sm:col-span-2" placeholder="Reason" value={leaveReason}
                     onChange={e => setLeaveReason(e.target.value)} required />
              <button type="submit" disabled={busy} className="btn-primary sm:col-span-2">Submit request</button>
            </form>
          </div>
          <ul className="space-y-2">
            {leaves.map(l => (
              <li key={l.id} className="card flex flex-wrap justify-between gap-2">
                <div>
                  <div className="font-medium">{l.memberName}</div>
                  <div className="text-sm text-slate-600">
                    {l.startDate} → {l.endDate} · {l.reason}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">Status: {l.status}</div>
                </div>
                {canManage && l.status === 'PENDING' && (
                  <div className="flex gap-2">
                    <button type="button" className="btn-primary text-xs" onClick={() => reviewLeave(l.id, true)}>Approve</button>
                    <button type="button" className="btn-secondary text-xs" onClick={() => reviewLeave(l.id, false)}>Reject</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!loading && tab === 'progress' && canManage && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b">
                <th className="py-2 pr-4">Member</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Work done</th>
                <th className="py-2 pr-4">In progress</th>
                <th className="py-2 pr-4">Avg progress</th>
                <th className="py-2">Leave days</th>
              </tr>
            </thead>
            <tbody>
              {progress.map(p => (
                <tr key={p.userId} className="border-b border-slate-100">
                  <td className="py-2 pr-4">{p.name || p.email}</td>
                  <td className="py-2 pr-4">{p.role}</td>
                  <td className="py-2 pr-4">{p.completedAssignments}/{p.totalAssignments}</td>
                  <td className="py-2 pr-4">{p.inProgressAssignments}</td>
                  <td className="py-2 pr-4">{p.avgProgressPercent}%</td>
                  <td className="py-2">{p.approvedLeaveDays} days ({p.pendingLeaveRequests} pending)</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && tab === 'report' && canManage && report && (
        <div className="space-y-4">
          <div className="flex gap-3">
            <button type="button" onClick={downloadReport} className="btn-primary">Download full report</button>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
            {[
              ['Members', report.totalMembers],
              ['Team leads', report.teamLeads],
              ['Work items', report.totalWorkItems],
              ['Completed', report.completedWorkItems],
            ].map(([l, v]) => (
              <div key={l} className="card text-center">
                <div className="text-xl font-bold">{v}</div>
                <div className="text-xs text-slate-500">{l}</div>
              </div>
            ))}
          </div>
          <div className="card">
            <h3 className="font-semibold mb-2">Member summary</h3>
            <ul className="text-sm space-y-2">
              {report.memberProgress.map(m => (
                <li key={m.userId} className="border-b border-slate-100 pb-2">
                  <strong>{m.name}</strong> — {m.completedAssignments}/{m.totalAssignments} tasks done,
                  {' '}{m.avgProgressPercent}% avg, {m.approvedLeaveDays} leave days
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {!loading && tab === 'projects' && isOwner && overview && (
        <div className="space-y-4">
          {overview.projects.length === 0 ? (
            <div className="card text-slate-500">No projects yet.</div>
          ) : overview.projects.map(p => (
            <div key={p.id} className="card">
              <Link to={`/projects/${p.id}`} className="font-semibold text-brand-700 hover:underline">{p.name}</Link>
              <span className="text-xs text-slate-400 ml-2">{p.key}</span>
              <p className="text-xs text-slate-500 mt-1">{p.memberCount} members</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
