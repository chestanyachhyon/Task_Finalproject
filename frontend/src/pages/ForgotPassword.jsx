import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import toast from 'react-hot-toast'

export default function ForgotPassword() {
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-1">Forgot password</h1>
        <p className="text-center text-slate-500 mb-6">
          Enter the email you use to sign in. We will send a temporary password.
        </p>

        <form onSubmit={submit} className="space-y-3" data-testid="forgot-password-form">
          {message && (
            <div
              role="alert"
              data-testid="forgot-password-message"
              className={`text-sm rounded-lg px-3 py-2 border ${
                emailSent
                  ? 'text-green-800 bg-green-50 border-green-200'
                  : 'text-red-700 bg-red-50 border-red-200'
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
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? 'Sending…' : 'Send temporary password'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          <Link to="/login" className="text-brand-600 font-medium hover:underline">
            ← Back to sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
