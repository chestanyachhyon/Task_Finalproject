import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import GoogleLoginButton from '../components/GoogleLoginButton'
import toast from 'react-hot-toast'

export default function Login() {
  const { login, register, user } = useAuth()
  const nav = useNavigate()
  const [mode, setMode] = useState('login')   // 'login' | 'register'
  const [email, setEmail] = useState('demo@taskhub.local')
  const [password, setPassword] = useState('demo1234')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) { nav('/'); return null }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    try {
      if (mode === 'login') await login(email, password)
      else await register(email, password, name)
      nav('/')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Auth failed')
    } finally { setBusy(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-1">TaskHub Pro</h1>
        <p className="text-center text-slate-500 mb-6">
          {mode === 'login' ? 'Sign in to continue' : 'Create your account'}
        </p>

        <form onSubmit={submit} className="space-y-3">
          {mode === 'register' && (
            <div>
              <label className="label">Name</label>
              <input className="input" value={name} onChange={e => setName(e.target.value)} required />
            </div>
          )}
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" value={email}
                   onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" className="input" value={password}
                   onChange={e => setPassword(e.target.value)} required minLength={6} />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? '…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-slate-400 text-xs">
          <div className="flex-1 h-px bg-slate-200" />
          <span>OR</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        <div className="flex justify-center"><GoogleLoginButton /></div>

        <p className="mt-6 text-center text-sm text-slate-600">
          {mode === 'login' ? "Don't have an account?" : 'Already have one?'}{' '}
          <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                  className="text-brand-600 font-medium hover:underline">
            {mode === 'login' ? 'Create account' : 'Sign in'}
          </button>
        </p>

        <p className="mt-2 text-center text-xs text-slate-400">
          Demo account: demo@taskhub.local / demo1234
        </p>
      </div>
    </div>
  )
}
