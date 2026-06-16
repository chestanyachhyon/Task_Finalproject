import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import { EsewaPaymentActions, SandboxCredentialsNotice } from '../components/EsewaCheckout'
import { calculatePlanPrice } from '../utils/pricing'
import toast from 'react-hot-toast'

/** Guest org signup: pay with eSewa → account + credentials emailed */
export default function OrgPaySignup({ onBack }) {
  const [email, setEmail] = useState('')
  const [orgName, setOrgName] = useState('')
  const [teamSize, setTeamSize] = useState(5)
  const [quote, setQuote] = useState(calculatePlanPrice(5))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [esewaForm, setEsewaForm] = useState(null)
  const [demoMode, setDemoMode] = useState(true)

  useEffect(() => {
    api.get('/payments/config').then(r => setDemoMode(r.data.demoMode)).catch(() => {})
  }, [])

  useEffect(() => {
    api.get(`/payments/guest/quote?teamSize=${teamSize}`)
      .then(r => {
        const q = r.data
        setQuote({
          plan: q.plan,
          price: Number(q.amount),
          label: `Rs. ${Number(q.amount).toLocaleString('en-NP')}`,
          detail: q.detail,
          requiresPayment: q.requiresPayment,
        })
      })
      .catch(() => setQuote(calculatePlanPrice(teamSize)))
  }, [teamSize])

  async function handlePay(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/payments/guest/initiate', {
        email: email.trim(),
        organizationName: orgName.trim(),
        teamSize,
      })
      sessionStorage.setItem('th_guest_checkout', '1')
      setEsewaForm(data)
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not start payment'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  if (esewaForm) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          Rs. {Number(esewaForm.totalAmount).toLocaleString('en-NP')} · {esewaForm.plan} · {teamSize} seats
        </p>
        <SandboxCredentialsNotice />
        {error && (
          <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>
        )}
        <EsewaPaymentActions
          form={esewaForm}
          demoMode={demoMode}
          guestCheckout
          onError={setError}
        />
        <button type="button" onClick={() => setEsewaForm(null)} className="text-sm text-slate-500 w-full text-center">
          ← Back
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Pay with eSewa to create your organization. Login credentials will be emailed after successful payment.
      </p>
      <form onSubmit={handlePay} className="space-y-3">
        {error && (
          <div role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}
        <div>
          <label className="label">Organization name</label>
          <input className="input" value={orgName} onChange={e => setOrgName(e.target.value)} required
                 placeholder="Acme Corp" />
        </div>
        <div>
          <label className="label">Your email (login)</label>
          <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required
                 placeholder="you@company.com" />
        </div>
        <div>
          <label className="text-sm text-slate-600">Team size (members you can add)</label>
          <div className="flex items-center justify-between mt-1 mb-2">
            <span className="font-semibold text-brand-700">{teamSize} users</span>
            <span className="text-xs text-slate-500">{quote.plan}</span>
          </div>
          <input type="range" min={4} max={50} value={teamSize}
                 onChange={e => setTeamSize(Number(e.target.value))}
                 className="w-full accent-brand-600" />
          <div className="text-sm text-slate-600 mt-1">{quote.detail} — {quote.label}/month</div>
        </div>
        <SandboxCredentialsNotice className="text-xs" />
        <button type="submit" disabled={loading || teamSize < 4} className="btn-primary w-full">
          {loading ? 'Preparing…' : 'Pay with eSewa'}
        </button>
      </form>
      <p className="text-center text-sm">
        <button type="button" onClick={onBack} className="text-brand-600 hover:underline">
          ← Back to sign in
        </button>
      </p>
    </div>
  )
}
