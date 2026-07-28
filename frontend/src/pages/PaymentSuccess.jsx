import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import api from '../api/client'
import BrandLogo from '../components/BrandLogo'
import ThemeToggle from '../components/ThemeToggle'
import { useTheme } from '../context/ThemeContext'

export default function PaymentSuccess() {
  const { isDark } = useTheme()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [guest, setGuest] = useState(false)

  useEffect(() => {
    const data = searchParams.get('data')
    if (!data) {
      setError('No payment data received from eSewa.')
      setLoading(false)
      return
    }

    const token = localStorage.getItem('th_token')
    const isGuestCheckout = sessionStorage.getItem('th_guest_checkout') === '1'

    if (isGuestCheckout || !token) {
      setGuest(true)
      api.post('/payments/guest/verify', { data })
        .then(r => {
          setResult(r.data)
          if (r.data.status === 'COMPLETE' && r.data.token) {
            localStorage.setItem('th_token', r.data.token)
            localStorage.setItem('th_user', JSON.stringify(r.data.user))
            sessionStorage.removeItem('th_guest_checkout')
          }
        })
        .catch(e => setError(e.response?.data?.message || 'Payment verification failed'))
        .finally(() => setLoading(false))
      return
    }

    api.post('/payments/verify', { data })
      .then(r => {
        setResult(r.data)
        if (r.data.status === 'COMPLETE') {
          return api.get('/users/me').then(me => {
            localStorage.setItem('th_user', JSON.stringify(me.data))
          })
        }
      })
      .catch(e => setError(e.response?.data?.message || 'Payment verification failed'))
      .finally(() => setLoading(false))
  }, [searchParams])

  const logoColor = isDark ? 'white' : 'accent'
  const logoText = isDark ? 'text-white' : 'text-app'

  if (loading) {
    return (
      <div className="auth-shell flex flex-col items-center justify-center gap-4 relative">
        <div className="absolute top-4 right-4"><ThemeToggle /></div>
        <BrandLogo color={logoColor} size={48} withText textClassName={`${logoText} text-lg`} />
        <p className="text-app-muted">Verifying payment with eSewa…</p>
      </div>
    )
  }

  const success = result?.status === 'COMPLETE'

  return (
    <div className="auth-shell flex items-center justify-center p-6 relative">
      <div className="absolute top-4 right-4"><ThemeToggle /></div>
      <div className="card max-w-md w-full text-center space-y-4">
        <div className="flex justify-center">
          <BrandLogo to="/" color={logoColor} size={40} withText textClassName={logoText} />
        </div>
        {success ? (
          <>
            <div className="text-5xl">✓</div>
            <h1 className="text-2xl font-bold text-emerald-500">Payment successful</h1>
            <p className="text-app-muted">{result.message}</p>
            {guest && (
              <p className="text-sm text-app-muted">
                {result.credentialsEmailed
                  ? 'Login credentials have been sent to your email. You are now signed in.'
                  : 'Your account was created but the email could not be sent. Change your password in Profile after signing in.'}
              </p>
            )}
            <div className="text-sm text-app-faint space-y-1">
              <p>Plan: <strong className="text-app">{result.plan}</strong> ({result.teamSize} users)</p>
              {result.totalAmount != null && (
                <p>Amount: Rs. {Number(result.totalAmount).toLocaleString('en-NP')}</p>
              )}
              {result.esewaRefId && <p>Ref: {result.esewaRefId}</p>}
            </div>
            <button
              type="button"
              onClick={() => navigate(guest ? '/organization' : '/dashboard')}
              className="btn-primary inline-block mt-4 px-6 py-2.5"
            >
              {guest ? 'Go to organization panel' : 'Go to dashboard'}
            </button>
          </>
        ) : (
          <>
            <div className="text-5xl">!</div>
            <h1 className="text-2xl font-bold text-amber-500">
              {error ? 'Verification issue' : 'Payment not completed'}
            </h1>
            <p className="text-app-muted">{error || result?.message || 'Status unknown'}</p>
            {result?.transactionUuid && (
              <p className="text-xs text-app-faint">Transaction: {result.transactionUuid}</p>
            )}
            <div className="flex flex-col gap-2 mt-4">
              <Link to={guest ? '/login' : '/checkout'} className="btn-primary px-6 py-2.5">Try again</Link>
              <Link to="/login" className="text-sm text-accent hover:underline">Sign in</Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
