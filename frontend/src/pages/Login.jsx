import { useState } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import GoogleLoginButton from '../components/GoogleLoginButton'
import OrgPaySignup from '../components/OrgPaySignup'
import toast from 'react-hot-toast'

export default function Login() {
  const { login, register, user } = useAuth()
  const nav = useNavigate()
  const [searchParams] = useSearchParams()
  const next = searchParams.get('next') || '/dashboard'
  const [mode, setMode] = useState('login')   // 'login' | 'register' | 'pay'
  const [email, setEmail] = useState('demo@taskhub.local')
  const [password, setPassword] = useState('demo1234')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (user) { nav(next.startsWith('/') ? next : '/dashboard'); return null }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'login') await login(email, password)
      else await register(email, password, name)
      nav(next.startsWith('/') ? next : '/dashboard')
    } catch (e) {
      const msg = e.response?.data?.message || 'Auth failed'
      setError(msg)
      toast.error(msg)
    } finally { setBusy(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700 p-4">
      <div className={`bg-white rounded-xl shadow-2xl p-8 w-full ${mode === 'pay' ? 'max-w-lg' : 'max-w-md'}`}>
        <h1 className="text-2xl font-bold text-center mb-1">TaskHub Pro</h1>
        <p className="text-center text-slate-500 mb-6">
          {mode === 'login' ? 'Sign in to continue'
            : mode === 'register' ? 'Create your account'
            : 'Pay with eSewa & create organization'}
        </p>
        <p className="text-center -mt-4 mb-4">
          <Link to="/" className="text-xs text-brand-600 hover:underline">← Back to home</Link>
        </p>

        {mode === 'pay' ? (
          <OrgPaySignup onBack={() => setMode('login')} />
        ) : (
        <form onSubmit={submit} className="space-y-3" data-testid="login-form">
          {error && (
            <div
              role="alert"
              data-testid="login-error"
              className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
            >
              {error}
            </div>
          )}
          {mode === 'register' && (
            <div>
              <label className="label">Name</label>
              <input className="input" value={name} onChange={e => setName(e.target.value)} required />
            </div>
          )}
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              className="input"
              value={email}
              onChange={e => { setEmail(e.target.value); setError('') }}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              className="input"
              value={password}
              onChange={e => { setPassword(e.target.value); setError('') }}
              required
              minLength={6}
            />
            {mode === 'login' && (
              <p className="mt-1 text-right">
                <Link to="/forgot-password" className="text-xs text-brand-600 hover:underline">
                  Forgot password?
                </Link>
              </p>
            )}
          </div>
          <button type="submit" disabled={busy} data-testid="login-submit" className="btn-primary w-full">
            {busy ? '…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        )}

        {mode !== 'pay' && (
        <>
        <div className="my-5 flex items-center gap-3 text-slate-400 text-xs">
          <div className="flex-1 h-px bg-slate-200" />
          <span>OR</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        <GoogleLoginButton />

        <p className="mt-6 text-center text-sm text-slate-600">
          {mode === 'login' ? "Don't have an account?" : 'Already have one?'}{' '}
          <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                  className="text-brand-600 font-medium hover:underline">
            {mode === 'login' ? 'Create account' : 'Sign in'}
          </button>
        </p>

        <p className="mt-4 text-center">
          <button type="button" onClick={() => setMode('pay')}
                  className="text-sm font-medium text-green-700 hover:underline">
            Pay with eSewa — new organization
          </button>
        </p>

        <p className="mt-2 text-center text-xs text-slate-400">
          Demo account: demo@taskhub.local / demo1234
        </p>
        </>
        )}
      </div>
    </div>
  )
}
