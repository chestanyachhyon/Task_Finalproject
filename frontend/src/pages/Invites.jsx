import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import toast from 'react-hot-toast'

/** Project invites to you + organization members (paid org owners). */
export default function Invites() {
  const { user, updateUser } = useAuth()
  const [invites, setInvites] = useState([])
  const [orgMembers, setOrgMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const nav = useNavigate()

  const isOrgOwner = user?.canAccessOrganization

  function load() {
    setLoading(true)
    const requests = [api.get('/invites/mine')]
    if (isOrgOwner) requests.push(api.get('/organization/members'))
    Promise.all(requests)
      .then(([invRes, memRes]) => {
        setInvites(invRes.data)
        setOrgMembers(memRes?.data?.filter(m => m.role !== 'OWNER') ?? [])
      })
      .catch(() => {
        setInvites([])
        setOrgMembers([])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [isOrgOwner])

  async function accept(id) {
    try {
      const { data } = await api.post(`/invites/${id}/accept`)
      toast.success(data.message || 'Invite accepted')
      try {
        const me = await api.get('/users/me')
        updateUser(me.data)
      } catch { /* ignore */ }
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

  async function addMember(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await api.post('/organization/members', { email: email.trim(), name: name.trim() || undefined })
      toast.success('Member added — login credentials sent by email')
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
    if (!confirm('Remove this member from your organization?')) return
    try {
      await api.delete(`/organization/members/${id}`)
      toast.success('Member removed')
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    }
  }

  if (loading) return <div className="text-slate-500">Loading…</div>

  return (
    <div className="space-y-8 max-w-2xl">
      {isOrgOwner && (
        <section className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold">Organization members</h1>
            <p className="text-slate-600 mt-1">
              People you add here can sign in with the credentials emailed to them.
              They do not get access to the Organization panel — only you do as the paying owner.
            </p>
          </div>

          <div className="card">
            <h2 className="font-semibold mb-3">Add member</h2>
            <form onSubmit={addMember} className="grid sm:grid-cols-3 gap-3">
              <input className="input" type="email" placeholder="Email" value={email}
                     onChange={e => setEmail(e.target.value)} required />
              <input className="input" placeholder="Name (optional)" value={name}
                     onChange={e => setName(e.target.value)} />
              <button type="submit" disabled={busy} className="btn-primary">
                {busy ? '…' : 'Add member'}
              </button>
            </form>
          </div>

          {orgMembers.length === 0 ? (
            <div className="card text-slate-500 text-sm">No members added yet.</div>
          ) : (
            <ul className="space-y-2">
              {orgMembers.map(m => (
                <li key={m.id} className="card flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold">{m.name || m.email}</div>
                    <div className="text-sm text-slate-600">{m.email}</div>
                    <div className="text-xs text-slate-400 mt-1">
                      Added {new Date(m.joinedAt).toLocaleDateString()} · {m.role}
                    </div>
                  </div>
                  <button type="button" onClick={() => removeMember(m.id)}
                          className="text-red-600 hover:underline text-sm">
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">Your project invites</h2>
          <p className="text-slate-600 mt-1 text-sm">
            Invitations sent to your email. Accept within 7 days to join a project.
          </p>
        </div>

        {invites.length === 0 ? (
          <div className="card text-slate-500 text-sm">No pending project invites.</div>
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
      </section>

      <Link
        to={user?.accountType === 'PERSONAL' && !user?.orgRole ? '/personal' : '/projects'}
        className="text-brand-600 hover:underline text-sm"
      >
        ← Back
      </Link>
    </div>
  )
}
