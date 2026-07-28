import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import toast from 'react-hot-toast'
import BrandLogo from '../components/BrandLogo'

export default function AcceptInvite() {
  const { token } = useParams()
  const { user, loading, updateUser } = useAuth()
  const nav = useNavigate()
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [projectName, setProjectName] = useState('')

  useEffect(() => {
    if (loading || !user || !token || done) return
    setBusy(true)
    api.post(`/invites/accept/${token}`)
      .then(async (r) => {
        setDone(true)
        setProjectName(r.data.projectName)
        toast.success(r.data.message || 'Invite accepted')
        // Refresh account type (PERSONAL → ORGANIZATION) so project routes unlock
        try {
          const me = await api.get('/users/me')
          updateUser(me.data)
        } catch { /* ignore */ }
        setTimeout(() => nav(`/projects/${r.data.projectId}`), 1500)
      })
      .catch(e => {
        toast.error(e.response?.data?.message || 'Could not accept invite')
      })
      .finally(() => setBusy(false))
  }, [loading, user, token, done, nav, updateUser])

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-slate-500 bg-slate-50">
        <BrandLogo color="accent" size={40} withText textClassName="text-slate-800" />
        <p>Loading…</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
        <div className="card max-w-md text-center space-y-4">
          <div className="flex justify-center">
            <BrandLogo to="/" color="accent" size={40} withText textClassName="text-slate-800" />
          </div>
          <h1 className="text-xl font-bold">Project invite</h1>
          <p className="text-slate-600 text-sm">
            Sign in with the email address that received the invite, then open this link again.
          </p>
          <Link to={`/login?next=/invites/accept/${token}`} className="btn-primary inline-flex">
            Sign in to accept
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
      <div className="card max-w-md text-center space-y-3">
        <div className="flex justify-center">
          <BrandLogo to="/" color="accent" size={40} withText textClassName="text-slate-800" />
        </div>
        {busy && <p className="text-slate-600">Accepting invite…</p>}
        {done && (
          <>
            <p className="text-emerald-700 font-medium">Joined {projectName}!</p>
            <p className="text-sm text-slate-500">Redirecting to project…</p>
          </>
        )}
        {!busy && !done && (
          <Link to="/invites" className="text-brand-600 hover:underline text-sm">View all invites</Link>
        )}
      </div>
    </div>
  )
}
