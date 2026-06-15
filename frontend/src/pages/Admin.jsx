import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

const TABS = ['Overview', 'Teams', 'Users', 'Activity']

const ROLE_BADGE = {
  OWNER: 'bg-violet-100 text-violet-800',
  MEMBER: 'bg-blue-100 text-blue-800',
  VIEWER: 'bg-slate-100 text-slate-700',
  ADMIN: 'bg-rose-100 text-rose-800',
  USER: 'bg-slate-100 text-slate-600',
}

const ACTIVITY_BADGE = {
  TASK: 'bg-indigo-100 text-indigo-800',
  CHAT: 'bg-emerald-100 text-emerald-800',
  COMMENT: 'bg-amber-100 text-amber-800',
  INVITE: 'bg-pink-100 text-pink-800',
}

function Badge({ label, map }) {
  const cls = map[label] || 'bg-slate-100 text-slate-600'
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${cls}`}>
      {label}
    </span>
  )
}

function fmtDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString()
}

export default function Admin() {
  const [tab, setTab] = useState('Overview')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [overview, setOverview] = useState(null)
  const [teams, setTeams] = useState([])
  const [users, setUsers] = useState([])
  const [activities, setActivities] = useState([])

  useEffect(() => {
    setLoading(true)
    setError('')
    const load = async () => {
      try {
        if (tab === 'Overview') {
          const { data } = await api.get('/admin/overview')
          setOverview(data)
        } else if (tab === 'Teams') {
          const { data } = await api.get('/admin/teams')
          setTeams(data)
        } else if (tab === 'Users') {
          const { data } = await api.get('/admin/users')
          setUsers(data)
        } else {
          const { data } = await api.get('/admin/activities?limit=80')
          setActivities(data)
        }
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load admin data')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [tab])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Panel</h1>
        <p className="text-sm text-slate-500 mt-1">
          View all teams, members, owners, and activity across the workspace.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {TABS.map(t => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              tab === t ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {error && (
        <div className="card border border-red-200 bg-red-50 text-red-700 text-sm">{error}</div>
      )}

      {loading ? (
        <div className="text-slate-500">Loading…</div>
      ) : (
        <>
          {tab === 'Overview' && overview && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                ['Users', overview.totalUsers],
                ['Projects', overview.totalProjects],
                ['Tasks', overview.totalTasks],
                ['Members', overview.totalMembers],
                ['Pending invites', overview.pendingInvites],
              ].map(([label, value]) => (
                <div key={label} className="card">
                  <div className="text-sm text-slate-500">{label}</div>
                  <div className="text-3xl font-bold mt-1">{value}</div>
                </div>
              ))}
            </div>
          )}

          {tab === 'Teams' && (
            <div className="space-y-4">
              {teams.length === 0 && (
                <p className="text-slate-500 text-sm">No projects yet.</p>
              )}
              {teams.map(team => (
                <div key={team.projectId} className="card space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-slate-500">{team.key}</span>
                        <Link
                          to={`/projects/${team.projectId}`}
                          className="text-lg font-semibold text-brand-700 hover:underline"
                        >
                          {team.name}
                        </Link>
                      </div>
                      {team.description && (
                        <p className="text-sm text-slate-600 mt-1">{team.description}</p>
                      )}
                    </div>
                    <div className="text-sm text-slate-500">
                      {team.taskCount} task{team.taskCount !== 1 ? 's' : ''} · created {fmtDate(team.createdAt)}
                    </div>
                  </div>

                  <div className="rounded-lg bg-violet-50 border border-violet-100 px-4 py-3">
                    <div className="text-xs font-semibold text-violet-700 uppercase tracking-wide mb-1">Owner</div>
                    <div className="font-medium">{team.ownerName || '—'}</div>
                    <div className="text-sm text-slate-600">{team.ownerEmail}</div>
                  </div>

                  <div>
                    <div className="text-sm font-semibold text-slate-700 mb-2">Team members</div>
                    {team.members.length === 0 ? (
                      <p className="text-sm text-slate-500">No members.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-left text-slate-500 border-b">
                              <th className="py-2 pr-4">Name</th>
                              <th className="py-2 pr-4">Email</th>
                              <th className="py-2">Role</th>
                            </tr>
                          </thead>
                          <tbody>
                            {team.members.map(m => (
                              <tr key={m.userId} className="border-b border-slate-100">
                                <td className="py-2 pr-4">{m.name || '—'}</td>
                                <td className="py-2 pr-4 text-slate-600">{m.email}</td>
                                <td className="py-2"><Badge label={m.role} map={ROLE_BADGE} /></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {team.pendingInvites?.length > 0 && (
                    <div>
                      <div className="text-sm font-semibold text-slate-700 mb-2">Invites</div>
                      <ul className="space-y-2 text-sm">
                        {team.pendingInvites.map(inv => (
                          <li key={inv.id} className="flex flex-wrap items-center gap-2">
                            <span className="font-medium">{inv.email}</span>
                            <Badge label={inv.status} map={ROLE_BADGE} />
                            <span className="text-slate-500">
                              by {inv.invitedByName} · expires {fmtDate(inv.expiresAt)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === 'Users' && (
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-500 border-b">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">App role</th>
                    <th className="py-2 pr-4">Projects</th>
                    <th className="py-2">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} className="border-b border-slate-100">
                      <td className="py-2 pr-4">{u.name || '—'}</td>
                      <td className="py-2 pr-4 text-slate-600">{u.email}</td>
                      <td className="py-2 pr-4"><Badge label={u.role} map={ROLE_BADGE} /></td>
                      <td className="py-2 pr-4">{u.projectCount}</td>
                      <td className="py-2 text-slate-500">{fmtDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'Activity' && (
            <div className="space-y-3">
              {activities.length === 0 && (
                <p className="text-slate-500 text-sm">No activity recorded yet.</p>
              )}
              {activities.map((a, i) => (
                <div key={`${a.type}-${a.at}-${i}`} className="card flex flex-col sm:flex-row sm:items-start gap-3">
                  <div className="shrink-0">
                    <Badge label={a.type} map={ACTIVITY_BADGE} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">{a.summary}</div>
                    {a.detail && <div className="text-sm text-slate-600 mt-1">{a.detail}</div>}
                    <div className="text-xs text-slate-500 mt-2 flex flex-wrap gap-x-3 gap-y-1">
                      <span>{a.actorName} ({a.actorEmail})</span>
                      {a.projectKey && (
                        <Link to={`/projects/${a.projectId}`} className="text-brand-600 hover:underline">
                          {a.projectKey} — {a.projectName}
                        </Link>
                      )}
                      <span>{fmtDate(a.at)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
