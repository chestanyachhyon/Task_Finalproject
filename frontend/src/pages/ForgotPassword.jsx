import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import toast from 'react-hot-toast'
import BrandLogo from '../components/BrandLogo'
import ThemeToggle from '../components/ThemeToggle'
import { useTheme } from '../context/ThemeContext'

export default function ForgotPassword() {
  const { isDark } = useTheme()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [emailSent, setEmailSent] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setMessage('')
    setEmailSent(false)
    setBusy(true)
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() })
      setMessage(data.message)
      setEmailSent(data.emailSent)
      if (data.emailSent) toast.success('Check your email')
      else toast.error(data.message)
    } catch (err) {
      const msg = err.response?.data?.message || 'Request failed'
      setMessage(msg)
      toast.error(msg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-shell flex flex-col items-center justify-center p-4 gap-6 relative">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <BrandLogo
        to="/"
        color={isDark ? 'white' : 'accent'}
        size={48}
        withText
        textClassName={isDark ? 'text-white text-xl' : 'text-slate-900 text-xl'}
      />
      <div className="auth-panel rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-1 text-app">Forgot password</h1>
        <p className="text-center text-app-muted mb-6">
          Enter the email you use to sign in. We will send a temporary password.
        </p>

        <form onSubmit={submit} className="space-y-3" data-testid="forgot-password-form">
          {message && (
            <div
              role="alert"
              data-testid="forgot-password-message"
              className={`text-sm rounded-lg px-3 py-2 border ${
                emailSent
                  ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
                  : 'text-red-400 bg-red-500/10 border-red-500/30'
              }`}
            >
              {message}
            </div>
          )}
          <div>
            <label className="label" htmlFor="forgot-email">Email</label>
            <input
              id="forgot-email"
              name="email"
              type="email"
              className="input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <button type="submit" disabled={busy} data-testid="forgot-password-submit" className="btn-primary w-full">
            {busy ? 'Sending…' : 'Send temporary password'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-app-muted">
          <Link to="/login" className="text-accent font-medium hover:underline">
            ← Back to sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
