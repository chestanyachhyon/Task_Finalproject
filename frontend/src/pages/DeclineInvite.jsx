import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../api/client'
import toast from 'react-hot-toast'
import BrandLogo from '../components/BrandLogo'

export default function DeclineInvite() {
  const { token } = useParams()
  const nav = useNavigate()
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!token || done) return
    api.post(`/invites/decline/${token}`)
      .then(() => {
        setDone(true)
        toast.success('Invite declined')
      })
      .catch(e => {
        toast.error(e.response?.data?.message || 'Could not decline invite')
      })
  }, [token, done])

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
      <div className="card max-w-md text-center space-y-4">
        <div className="flex justify-center">
          <BrandLogo to="/" color="accent" size={40} withText textClassName="text-slate-800" />
        </div>
        <h1 className="text-xl font-bold">Project invite</h1>
        {done ? (
          <>
            <p className="text-slate-600">You declined this invite.</p>
            <Link to="/login" className="text-brand-600 hover:underline text-sm">Go to sign in</Link>
          </>
        ) : (
          <p className="text-slate-600">Declining invite…</p>
        )}
        {!done && (
          <button type="button" className="btn-secondary" onClick={() => nav('/')}>
            Cancel
          </button>
        )}
      </div>
    </div>
  )
}
