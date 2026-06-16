import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import toast from 'react-hot-toast'

export default function OrganizationPanel() {
  const [overview, setOverview] = useState(null)
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [tab, setTab] = useState('overview')

  function load() {
    setLoading(true)
    Promise.all([
      api.get('/organization/overview'),
      api.get('/organization/members'),
    ])
      .then(([ov, mem]) => {
        setOverview(ov.data)
        setMembers(mem.data)
        setError('')
      })
      .catch(e => setError(e.response?.data?.message || 'Could not load organization'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function addMember(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await api.post('/organization/members', { email: email.trim(), name: name.trim() || undefined })
      toast.success('Member added')
      setEmail('')
      setName('')
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member')
    } finally {
      setBusy(false)
    }
  }

  async function removeMember(id) {
    if (!confirm('Remove this member from the organization?')) return
    try {
      await api.delete(`/organization/members/${id}`)
      toast.success('Member removed')
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  if (loading) return <div className="text-slate-500">Loading organization…</div>
  if (error) {
    return (
      <div className="max-w-lg space-y-4">
        <h1 className="text-2xl font-bold">Organization</h1>
        <div className="card text-red-700">{error}</div>
        <Link to="/checkout" className="btn-primary inline-block">Upgrade plan</Link>
      </div>
    )
  }

  const org = overview.organization
  const seatsLeft = org.seatLimit - org.seatsUsed

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{org.name}</h1>
        <p className="text-sm text-slate-500 mt-1">Organization panel — manage members and view projects</p>
      </div>

      <div className="grid sm:grid-cols-4 gap-3">
        <div className="card text-center">
          <div className="text-2xl font-bold text-brand-700">{org.seatsUsed}/{org.seatLimit}</div>
          <div className="text-xs text-slate-500">Seats used</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold">{org.subscriptionPlan}</div>
          <div className="text-xs text-slate-500">Plan</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold">{overview.projectCount}</div>
          <div className="text-xs text-slate-500">Projects</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold">{seatsLeft}</div>
          <div className="text-xs text-slate-500">Seats available</div>
        </div>
      </div>

      {org.subscriptionExpiresAt && (
        <p className="text-sm text-slate-600">
          Subscription active until {new Date(org.subscriptionExpiresAt).toLocaleDateString()}
          {seatsLeft <= 0 && (
            <span className="text-amber-700 ml-2">· Seat limit reached — upgrade to add more</span>
          )}
        </p>
      )}

      <div className="flex gap-2 border-b border-slate-200">
        {['overview', 'members', 'projects'].map(t => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 -mb-px ${
              tab === t ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="card space-y-3">
          <h2 className="font-semibold">Summary</h2>
          <ul className="text-sm text-slate-600 space-y-1">
            <li>Total project members (across all projects): {overview.totalProjectMembers}</li>
            <li>Pending project invites: {overview.pendingProjectInvites}</li>
            <li>Organization members: {members.length}</li>
          </ul>
          <Link to="/checkout" className="btn-secondary inline-block text-sm">Upgrade / renew plan</Link>
        </div>
      )}

      {tab === 'members' && (
        <div className="space-y-4">
          <div className="card">
            <h2 className="font-semibold mb-3">Add member</h2>
            <p className="text-sm text-slate-600 mb-3">
              New users receive login credentials by email. You can add up to {org.seatLimit} members on your plan.
            </p>
            <form onSubmit={addMember} className="grid sm:grid-cols-3 gap-3">
              <input className="input" type="email" placeholder="Email" value={email}
                     onChange={e => setEmail(e.target.value)} required />
              <input className="input" placeholder="Name (optional)" value={name}
                     onChange={e => setName(e.target.value)} />
              <button type="submit" disabled={busy || seatsLeft <= 0} className="btn-primary">
                {busy ? '…' : 'Add member'}
              </button>
            </form>
          </div>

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
                    <td className="py-2 pr-4">{m.role}</td>
                    <td className="py-2">
                      {m.role !== 'OWNER' && (
                        <button type="button" onClick={() => removeMember(m.id)}
                                className="text-red-600 hover:underline text-xs">
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'projects' && (
        <div className="space-y-4">
          {overview.projects.length === 0 ? (
            <div className="card text-slate-500">No projects yet. Create one from the Projects page.</div>
          ) : (
            overview.projects.map(p => (
              <div key={p.id} className="card space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Link to={`/projects/${p.id}`} className="font-semibold text-brand-700 hover:underline">
                      {p.name}
                    </Link>
                    <span className="text-xs text-slate-400 ml-2">{p.key}</span>
                  </div>
                  <span className="text-xs text-slate-500">
                    {p.memberCount} members · {p.pendingInvites} pending invites
                  </span>
                </div>
                <ul className="text-sm text-slate-600 divide-y">
                  {p.members.map(m => (
                    <li key={m.userId} className="py-1 flex justify-between">
                      <span>{m.name || m.email}</span>
                      <span className="text-xs text-slate-400">{m.projectRole}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
