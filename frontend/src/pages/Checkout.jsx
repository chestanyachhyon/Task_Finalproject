import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import api from '../api/client'
import { EsewaPaymentActions, SandboxCredentialsNotice } from '../components/EsewaCheckout'
import { calculatePlanPrice } from '../utils/pricing'

export default function Checkout() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const initialUsers = Number(searchParams.get('users')) || 5

  const [teamSize, setTeamSize] = useState(initialUsers)
  const [quote, setQuote] = useState(calculatePlanPrice(initialUsers))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [esewaForm, setEsewaForm] = useState(null)
  const [demoMode, setDemoMode] = useState(true)

  useEffect(() => {
    api.get('/payments/config').then(r => setDemoMode(r.data.demoMode)).catch(() => {})
  }, [])

  useEffect(() => {
    api.get(`/payments/quote?teamSize=${teamSize}`)
      .then(r => {
        const q = r.data
        setQuote({
          plan: q.plan,
          price: Number(q.amount),
          label: Number(q.amount) === 0 ? 'Free' : `Rs. ${Number(q.amount).toLocaleString('en-NP')}`,
          detail: q.detail,
          requiresPayment: q.requiresPayment,
        })
      })
      .catch(() => setQuote(calculatePlanPrice(teamSize)))
  }, [teamSize])

  async function handlePay() {
    setError('')
    if (!quote.requiresPayment) {
      navigate('/dashboard')
      return
    }
    setLoading(true)
    try {
      const { data } = await api.post('/payments/initiate', { teamSize })
      setEsewaForm(data)
    } catch (e) {
      setError(e.response?.data?.message || 'Could not start payment')
    } finally {
      setLoading(false)
    }
  }

  if (esewaForm) {
    return (
      <div className="max-w-lg mx-auto space-y-6">
        <div>
          <Link to="/dashboard" className="text-sm text-brand-600 hover:underline">← Back</Link>
          <h1 className="text-2xl font-bold mt-2">eSewa payment</h1>
          <p className="text-sm text-slate-500 mt-1">
            Rs. {Number(esewaForm.totalAmount).toLocaleString('en-NP')} · {esewaForm.plan} plan
          </p>
        </div>

        <SandboxCredentialsNotice />

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <EsewaPaymentActions
          form={esewaForm}
          demoMode={demoMode}
          onError={setError}
        />

        <button
          type="button"
          onClick={() => setEsewaForm(null)}
          className="text-sm text-slate-500 hover:text-slate-700 w-full text-center"
        >
          Cancel
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div>
        <Link to="/dashboard" className="text-sm text-brand-600 hover:underline">← Back</Link>
        <h1 className="text-2xl font-bold mt-2">Checkout</h1>
        <p className="text-sm text-slate-500 mt-1">Pay securely with eSewa ePay</p>
      </div>

      <div className="card space-y-6">
        <div>
          <label className="text-sm text-slate-600">Team size</label>
          <div className="flex items-center justify-between mt-2 mb-2">
            <span className="font-semibold text-brand-700">{teamSize} users</span>
            <span className="text-xs text-slate-500">{quote.plan} plan</span>
          </div>
          <input
            type="range"
            min={1}
            max={50}
            value={teamSize}
            onChange={e => setTeamSize(Number(e.target.value))}
            className="w-full accent-brand-600"
          />
        </div>

        <div className="p-4 rounded-lg bg-brand-50 border border-brand-100">
          <div className="text-2xl font-bold text-slate-900">
            {quote.price === 0 ? 'Free' : `${quote.label}/month`}
          </div>
          <div className="text-sm text-slate-600 mt-1">{quote.detail}</div>
        </div>

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {quote.requiresPayment && <SandboxCredentialsNotice />}

        {quote.requiresPayment ? (
          <button
            type="button"
            onClick={handlePay}
            disabled={loading}
            className="btn-primary w-full py-3"
          >
            {loading ? 'Preparing…' : 'Pay with eSewa'}
          </button>
        ) : (
          <Link to="/dashboard" className="btn-primary w-full block text-center py-3">
            Continue free — go to dashboard
          </Link>
        )}
      </div>
    </div>
  )
}
