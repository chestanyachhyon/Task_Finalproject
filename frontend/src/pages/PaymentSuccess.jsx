import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../api/client'

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const data = searchParams.get('data')
    if (!data) {
      setError('No payment data received from eSewa.')
      setLoading(false)
      return
    }

    const token = localStorage.getItem('th_token')
    if (!token) {
      sessionStorage.setItem('th_payment_data', data)
      setError('Please sign in to complete payment verification.')
      setLoading(false)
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Verifying payment with eSewa…
      </div>
    )
  }

  const success = result?.status === 'COMPLETE'

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="card max-w-md w-full text-center space-y-4">
        {success ? (
          <>
            <div className="text-5xl">✓</div>
            <h1 className="text-2xl font-bold text-green-700">Payment successful</h1>
            <p className="text-slate-600">{result.message}</p>
            <div className="text-sm text-slate-500 space-y-1">
              <p>Plan: <strong>{result.plan}</strong> ({result.teamSize} users)</p>
              <p>Amount: Rs. {Number(result.totalAmount).toLocaleString('en-NP')}</p>
              {result.esewaRefId && <p>Ref: {result.esewaRefId}</p>}
            </div>
            <Link to="/dashboard" className="btn-primary inline-block mt-4 px-6 py-2.5">
              Go to dashboard
            </Link>
          </>
        ) : (
          <>
            <div className="text-5xl">!</div>
            <h1 className="text-2xl font-bold text-amber-700">
              {error ? 'Verification issue' : 'Payment not completed'}
            </h1>
            <p className="text-slate-600">{error || result?.message || 'Status unknown'}</p>
            {result?.transactionUuid && (
              <p className="text-xs text-slate-400">Transaction: {result.transactionUuid}</p>
            )}
            <div className="flex flex-col gap-2 mt-4">
              <Link to="/checkout" className="btn-primary px-6 py-2.5">Try again</Link>
              <Link to="/dashboard" className="text-sm text-brand-600 hover:underline">Dashboard</Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
