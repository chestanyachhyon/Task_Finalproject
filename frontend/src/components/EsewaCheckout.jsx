import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import { ESEWA_SANDBOX } from '../utils/esewa'
import { openEsewaPayment } from '../utils/openEsewaPayment'

export function SandboxCredentialsNotice({ className = '' }) {
  return (
    <div className={`rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm ${className}`}>
      <p className="font-semibold text-amber-900">Sandbox login only — not your real eSewa ID</p>
      <p className="text-amber-800 mt-1">
        The payment page may open <strong>esewa.com.np</strong> for login. That is normal.
        Use a <strong>test ID</strong> below — your personal number will show &quot;invalid&quot; or &quot;not active&quot;.
      </p>
      <p className="mt-2 text-xs font-semibold text-amber-900">Primary test IDs (try in order):</p>
      <ul className="mt-1 space-y-1 text-amber-900 font-mono text-xs">
        {ESEWA_SANDBOX.ids.map(id => (
          <li key={id}>eSewa ID: <strong>{id}</strong></li>
        ))}
        <li>Password: <strong>{ESEWA_SANDBOX.password}</strong></li>
        <li>OTP: <strong>{ESEWA_SANDBOX.otp}</strong></li>
      </ul>
      <p className="mt-2 text-xs text-amber-800">
        If those fail, try legacy IDs: {ESEWA_SANDBOX.legacyIds.join(', ')} (same password/OTP).
      </p>
      <a
        href={ESEWA_SANDBOX.docsUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-block mt-2 text-xs text-brand-700 hover:underline"
      >
        eSewa official test credentials →
      </a>
    </div>
  )
}

export function EsewaPaymentActions({ form, demoMode, onDemoComplete, onError, guestCheckout = false }) {
  const navigate = useNavigate()

  function handleOpenEsewa() {
    try {
      openEsewaPayment(form)
    } catch (e) {
      onError?.(e.message)
    }
  }

  async function completeDemo() {
    try {
      const path = guestCheckout
        ? `/payments/guest/${form.transactionUuid}/demo-complete`
        : `/payments/${form.transactionUuid}/demo-complete`
      const { data } = await api.post(path)
      onDemoComplete?.(data)
      if (guestCheckout && data.token) {
        localStorage.setItem('th_token', data.token)
        localStorage.setItem('th_user', JSON.stringify(data.user))
        sessionStorage.removeItem('th_guest_checkout')
        navigate('/organization')
        return
      }
      navigate('/dashboard')
    } catch (e) {
      onError?.(e.response?.data?.message || 'Demo payment failed')
    }
  }

  return (
    <div className="space-y-3">
      <button type="button" onClick={handleOpenEsewa} className="btn-primary w-full py-3">
        Open eSewa payment (new tab)
      </button>
      <p className="text-xs text-slate-500 text-center">
        TaskHub stays open here. Complete payment in the eSewa tab — you will return to the success page there.
      </p>
      {demoMode && (
        <div className="border-t border-slate-200 pt-4 space-y-2">
          <p className="text-xs text-slate-600">
            <strong>Sandbox login not working?</strong> eSewa UAT test accounts are often unavailable.
            For your project demo, you can complete payment locally:
          </p>
          <button type="button" onClick={completeDemo} className="btn-secondary w-full py-2.5">
            Complete demo payment (skip eSewa login)
          </button>
        </div>
      )}
    </div>
  )
}
