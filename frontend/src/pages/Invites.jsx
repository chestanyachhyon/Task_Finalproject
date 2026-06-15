import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/client'
import toast from 'react-hot-toast'

/** Invites sent TO you — accept or decline. Owners manage invites on each project page. */
export default function Invites() {
  const [invites, setInvites] = useState([])
  const [loading, setLoading] = useState(true)
  const nav = useNavigate()

  function load() {
    setLoading(true)
    api.get('/invites/mine')
      .then(r => setInvites(r.data))
      .catch(() => setInvites([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function accept(id) {
    try {
      const { data } = await api.post(`/invites/${id}/accept`)
      toast.success(data.message || 'Invite accepted')
      nav(`/projects/${data.projectId}`)
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not accept invite')
    }
  }

  async function decline(id) {
    try {
      await api.post(`/invites/${id}/decline`)
      toast.success('Invite declined')
      load()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not decline invite')
    }
  }

  if (loading) return <div className="text-slate-500">Loading invites…</div>

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Your project invites</h1>
        <p className="text-slate-600 mt-1">
          Invitations sent to your email appear here. Accept within 7 days to access project tasks.
          Project owners manage team invites from each project&apos;s page.
        </p>
      </div>

      {invites.length === 0 ? (
        <div className="card text-slate-500 text-sm">No pending invites for your account.</div>
      ) : (
        <ul className="space-y-3">
          {invites.map(inv => (
            <li key={inv.id} className="card flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-semibold">{inv.projectName}</div>
                <div className="text-sm text-slate-600">Invited by {inv.invitedByName}</div>
                <div className="text-xs text-amber-700 mt-1">
                  Pending · {inv.daysLeft} day(s) left
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn-primary" onClick={() => accept(inv.id)}>
                  Accept
                </button>
                <button type="button" className="btn-secondary" onClick={() => decline(inv.id)}>
                  Decline
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Link to="/projects" className="text-brand-600 hover:underline text-sm">← Back to projects</Link>
    </div>
  )
}
