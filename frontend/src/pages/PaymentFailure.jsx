import { Link, useSearchParams } from 'react-router-dom'

export default function PaymentFailure() {
  const [searchParams] = useSearchParams()
  const data = searchParams.get('data')

  let message = 'Your payment was cancelled or could not be completed.'
  if (data) {
    try {
      const json = JSON.parse(atob(data))
      if (json.status) message = `Payment status: ${json.status}`
    } catch {
      // ignore decode errors
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="card max-w-md w-full text-center space-y-4">
        <div className="text-5xl">✕</div>
        <h1 className="text-2xl font-bold text-red-700">Payment failed</h1>
        <p className="text-slate-600">{message}</p>
        <p className="text-sm text-slate-500">
          No charges were applied. You can try again or choose a different plan.
        </p>
        <div className="flex flex-col gap-2 mt-4">
          <Link to="/checkout" className="btn-primary px-6 py-2.5">Back to checkout</Link>
          <Link to="/" className="text-sm text-brand-600 hover:underline">Return home</Link>
        </div>
      </div>
    </div>
  )
}
