import { useEffect, useState } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import GoogleLoginButton from '../components/GoogleLoginButton'
import OrgPaySignup from '../components/OrgPaySignup'
import BrandLogo from '../components/BrandLogo'
import ThemeToggle from '../components/ThemeToggle'
import api from '../api/client'
import toast from 'react-hot-toast'
import { defaultHomePath } from '../utils/accountType'
import { useTheme } from '../context/ThemeContext'

const FEATURES = [
  { title: 'Team Collaboration', desc: 'Work together on shared projects' },
  { title: 'Secure & Private', desc: 'Your data stays protected' },
  { title: 'Task Organization', desc: 'Kanban, lists, and priorities' },
  { title: 'Track Progress', desc: 'See status at a glance' },
  { title: 'Cloud Sync', desc: 'Access tasks anywhere' },
  { title: 'Smart Reminders', desc: 'Never miss a deadline' },
]

function FieldIcon({ children }) {
  return (
    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-app-faint pointer-events-none">
      {children}
    </span>
  )
}

function PasswordInput({ id, value, onChange, required = true, minLength = 6 }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <FieldIcon>
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      </FieldIcon>
      <input
        id={id}
        name={id}
        type={show ? 'text' : 'password'}
        className="input pl-10 pr-10"
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
      />
      <button
        type="button"
        onClick={() => setShow(s => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-app-faint hover:text-app-muted"
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? '🙈' : '👁'}
      </button>
    </div>
  )
}

export default function Login() {
  const { login, register, user } = useAuth()
  const { isDark } = useTheme()
  const nav = useNavigate()
  const [searchParams] = useSearchParams()
  const nextParam = searchParams.get('next')
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login'
  const initialType = searchParams.get('type') === 'organization' ? 'organization' : 'personal'
  const initialOrgCode = searchParams.get('orgCode') || searchParams.get('invite') || ''

  const [mode, setMode] = useState(initialMode)
  const [accountType, setAccountType] = useState(initialType)
  const [email, setEmail] = useState(initialMode === 'login' ? 'demo@taskhub.local' : '')
  const [password, setPassword] = useState(initialMode === 'login' ? 'demo1234' : '')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [name, setName] = useState('')
  const [orgCode, setOrgCode] = useState(initialOrgCode)
  const [orgPreview, setOrgPreview] = useState(null)
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (mode !== 'register' || accountType !== 'organization' || !orgCode.trim()) {
      setOrgPreview(null)
      return
    }
    const timer = setTimeout(() => {
      api.get(`/auth/org-code/${encodeURIComponent(orgCode.trim())}`)
        .then(r => setOrgPreview(r.data))
        .catch(() => setOrgPreview({ valid: false }))
    }, 400)
    return () => clearTimeout(timer)
  }, [mode, accountType, orgCode])

  if (user) {
    const dest = nextParam || defaultHomePath(user)
    nav(dest.startsWith('/') ? dest : defaultHomePath(user))
    return null
  }

  function resolveDestination(loggedInUser) {
    if (nextParam && nextParam !== '/dashboard') return nextParam
    return defaultHomePath(loggedInUser)
  }

  async function submit(e) {
    e.preventDefault()
    setError('')

    if (mode === 'register') {
      if (password !== confirmPassword) {
        setError('Passwords do not match')
        toast.error('Passwords do not match')
        return
      }
      if (!agreeTerms) {
        setError('Please agree to the Terms of Service')
        toast.error('Please agree to the Terms of Service')
        return
      }
      if (accountType === 'organization' && !orgCode.trim()) {
        setError('Organization code is required')
        toast.error('Organization code is required')
        return
      }
    }

    setBusy(true)
    try {
      let loggedInUser
      if (mode === 'login') {
        loggedInUser = await login(email, password)
      } else {
        loggedInUser = await register({
          email,
          password,
          name,
          accountType: accountType === 'organization' ? 'ORGANIZATION' : 'PERSONAL',
          organizationCode: accountType === 'organization' ? orgCode.trim() : undefined,
          inviteToken: accountType === 'organization' && initialOrgCode ? initialOrgCode.trim() : undefined,
        })
      }
      nav(resolveDestination(loggedInUser))
    } catch (err) {
      const msg = err.response?.data?.message || 'Auth failed'
      setError(msg)
      toast.error(msg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-shell flex flex-col">
      <header className="auth-header flex items-center justify-between px-4 sm:px-6 lg:px-12 py-3 sm:py-4 border-b backdrop-blur gap-3">
        <BrandLogo
          to="/"
          color={isDark ? 'white' : 'accent'}
          size={32}
          withText
          textClassName={isDark ? 'text-white text-base sm:text-lg' : 'text-slate-900 text-base sm:text-lg'}
        />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {mode !== 'login' && mode !== 'pay' && (
            <button type="button" data-testid="switch-to-sign-in" onClick={() => setMode('login')} className="btn-primary px-4 sm:px-6 text-sm">
              Log In
            </button>
          )}
          {mode === 'login' && (
            <button type="button" data-testid="switch-to-sign-up" onClick={() => setMode('register')} className="btn-primary px-4 sm:px-6 text-sm">
              Sign Up
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 flex items-stretch min-h-0">
        <aside className="hidden lg:flex lg:w-[42%] xl:w-[45%] flex-col justify-center px-10 xl:px-16 py-12 border-r border-app">
          <h2 className="text-3xl xl:text-4xl font-bold text-app leading-tight mb-8">
            {mode === 'register'
              ? 'Create Your Account and Get Started'
              : 'Welcome Back to TaskHub Pro'}
          </h2>
          <ul className="space-y-5">
            {FEATURES.map(f => (
              <li key={f.title} className="flex gap-4">
                <span
                  className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-accent"
                  style={{ backgroundColor: 'color-mix(in srgb, var(--accent-hex) 15%, transparent)' }}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <div>
                  <div className="font-semibold text-app">{f.title}</div>
                  <div className="text-sm text-app-muted">{f.desc}</div>
                </div>
              </li>
            ))}
          </ul>
          <div
            className="mt-12 rounded-2xl border border-app p-8 text-center text-app-muted text-sm"
            style={{ backgroundColor: 'color-mix(in srgb, var(--accent-hex) 10%, var(--app-panel))' }}
          >
            Manage personal tasks or join your organization team
          </div>
        </aside>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10">
          <div className={`w-full auth-panel rounded-2xl shadow-xl p-5 sm:p-8 ${mode === 'pay' ? 'max-w-lg' : 'max-w-md'}`}>
            {mode === 'pay' ? (
              <>
                <h1 className="text-2xl font-bold text-center mb-1 text-app">New Organization</h1>
                <p className="text-center text-app-muted mb-6">Pay with eSewa & create your organization</p>
                <OrgPaySignup onBack={() => setMode('register')} />
              </>
            ) : (
              <>
                <div className="text-center mb-6">
                  <div
                    className="w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-3 text-accent"
                    style={{ backgroundColor: 'color-mix(in srgb, var(--accent-hex) 15%, transparent)' }}
                  >
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <h1 className="text-2xl font-bold text-app">{mode === 'login' ? 'Sign In' : 'Sign Up'}</h1>
                  <p className="text-sm text-app-muted mt-1">
                    {mode === 'login'
                      ? 'Enter your credentials to access your account'
                      : 'Fill in the details to create your account'}
                  </p>
                </div>

                <form onSubmit={submit} className="space-y-4" data-testid="login-form">
                  {error && (
                    <div role="alert" data-testid="login-error"
                      className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
                      {error}
                    </div>
                  )}

                  {mode === 'register' && (
                    <>
                      <div>
                        <label className="label">Full Name</label>
                        <div className="relative">
                          <FieldIcon>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          </FieldIcon>
                          <input
                            name="name"
                            data-testid="register-name"
                            className="input pl-10"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <p className="label mb-2">I want to join as</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <button
                            type="button"
                            data-testid="account-type-personal"
                            onClick={() => setAccountType('personal')}
                            className={`text-left p-4 rounded-xl border-2 transition ${
                              accountType === 'personal'
                                ? 'border-[var(--accent-hex)] ring-1 ring-[var(--accent-hex)]'
                                : 'border-app hover:border-app'
                            }`}
                            style={accountType === 'personal'
                              ? { backgroundColor: 'color-mix(in srgb, var(--accent-hex) 12%, transparent)' }
                              : undefined}
                          >
                            <div className="flex items-start gap-2">
                              <span className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                                accountType === 'personal' ? 'border-[var(--accent-hex)]' : 'border-app'
                              }`}>
                                {accountType === 'personal' && (
                                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent-hex)' }} />
                                )}
                              </span>
                              <div>
                                <div className="font-semibold text-sm">Private User (Personal)</div>
                                <div className="text-xs text-app-muted mt-1">Manage your personal tasks only</div>
                              </div>
                            </div>
                          </button>
                          <button
                            type="button"
                            data-testid="account-type-organization"
                            onClick={() => setAccountType('organization')}
                            className={`text-left p-4 rounded-xl border-2 transition ${
                              accountType === 'organization'
                                ? 'border-[var(--accent-hex)] ring-1 ring-[var(--accent-hex)]'
                                : 'border-app hover:border-app'
                            }`}
                            style={accountType === 'organization'
                              ? { backgroundColor: 'color-mix(in srgb, var(--accent-hex) 12%, transparent)' }
                              : undefined}
                          >
                            <div className="flex items-start gap-2">
                              <span className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                                accountType === 'organization' ? 'border-[var(--accent-hex)]' : 'border-app'
                              }`}>
                                {accountType === 'organization' && (
                                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent-hex)' }} />
                                )}
                              </span>
                              <div>
                                <div className="font-semibold text-sm">Team / Organization</div>
                                <div className="text-xs text-app-muted mt-1">Join with org code or invite link</div>
                              </div>
                            </div>
                          </button>
                        </div>
                      </div>

                      {accountType === 'organization' && (
                        <div>
                          <label className="label">Organization Code</label>
                          <div className="relative">
                            <FieldIcon>
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                              </svg>
                            </FieldIcon>
                            <input
                              name="organizationCode"
                              data-testid="organization-code"
                              className="input pl-10 uppercase tracking-wide"
                              value={orgCode}
                              onChange={e => setOrgCode(e.target.value.toUpperCase())}
                              placeholder="THUB-XXXXXX"
                              required
                            />
                          </div>
                          {orgPreview?.valid && (
                            <p className="text-xs text-emerald-600 mt-1">
                              Joining: {orgPreview.organizationName} ({orgPreview.plan})
                            </p>
                          )}
                          {orgCode.trim() && orgPreview && !orgPreview.valid && (
                            <p className="text-xs text-red-600 mt-1">Invalid or inactive organization code</p>
                          )}
                          <p className="text-xs text-app-faint mt-1">
                            Ask your organization owner for the code, or open the invite link they sent you.
                          </p>
                        </div>
                      )}
                    </>
                  )}

                  <div>
                    <label className="label" htmlFor="email">Email Address</label>
                    <div className="relative">
                      <FieldIcon>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </FieldIcon>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        className="input pl-10"
                        value={email}
                        onChange={e => { setEmail(e.target.value); setError('') }}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label" htmlFor="password">Password</label>
                    <PasswordInput
                      id="password"
                      value={password}
                      onChange={e => { setPassword(e.target.value); setError('') }}
                    />
                    {mode === 'login' && (
                      <p className="mt-1 text-right">
                        <Link to="/forgot-password" className="text-xs text-accent hover:underline">
                          Forgot password?
                        </Link>
                      </p>
                    )}
                  </div>

                  {mode === 'register' && (
                    <div>
                      <label className="label" htmlFor="confirmPassword">Confirm Password</label>
                      <PasswordInput
                        id="confirmPassword"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                      />
                    </div>
                  )}

                  {mode === 'register' && (
                    <label className="flex items-start gap-2 text-sm text-app-muted cursor-pointer">
                      <input
                        type="checkbox"
                        data-testid="agree-terms"
                        checked={agreeTerms}
                        onChange={e => setAgreeTerms(e.target.checked)}
                        className="mt-1 rounded border-app text-accent focus:ring-brand-500"
                      />
                      <span>I agree to the Terms of Service and Privacy Policy</span>
                    </label>
                  )}

                  <button type="submit" disabled={busy} data-testid="login-submit" className="btn-primary w-full py-3">
                    {busy ? '…' : mode === 'login' ? 'Sign In' : 'Create Account'}
                  </button>
                </form>

                <div className="my-5 flex items-center gap-3 text-app-faint text-xs">
                  <div className="flex-1 h-px bg-app-muted" />
                  <span>or sign up with</span>
                  <div className="flex-1 h-px bg-app-muted" />
                </div>

                <GoogleLoginButton />

                <p className="mt-6 text-center text-sm text-app-muted">
                  {mode === 'login' ? "Don't have an account?" : 'Already have one?'}{' '}
                  <button
                    type="button"
                    onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                    className="text-accent font-medium hover:underline"
                  >
                    {mode === 'login' ? 'Create account' : 'Sign in'}
                  </button>
                </p>

                {mode === 'register' && (
                  <p className="mt-4 text-center">
                    <button type="button" onClick={() => setMode('pay')}
                      className="text-sm font-medium text-green-700 hover:underline">
                      Create a new organization — Pay with eSewa
                    </button>
                  </p>
                )}

                {mode === 'login' && (
                  <p className="mt-2 text-center text-xs text-app-faint">
                    Demo: demo@taskhub.local / demo1234
                  </p>
                )}
              </>
            )}

            <p className="text-center mt-4">
              <Link to="/" className="text-xs text-accent hover:underline">← Back to home</Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}
