import { Link, useSearchParams } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import ThemeToggle from '../components/ThemeToggle'
import { useTheme } from '../context/ThemeContext'

export default function PaymentFailure() {
  const { isDark } = useTheme()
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
    <div className="auth-shell flex items-center justify-center p-6 relative">
      <div className="absolute top-4 right-4"><ThemeToggle /></div>
      <div className="card max-w-md w-full text-center space-y-4">
        <div className="flex justify-center">
          <BrandLogo
            to="/"
            color={isDark ? 'white' : 'accent'}
            size={40}
            withText
            textClassName={isDark ? 'text-white' : 'text-app'}
          />
        </div>
        <div className="text-5xl">✕</div>
        <h1 className="text-2xl font-bold text-red-500">Payment failed</h1>
        <p className="text-app-muted">{message}</p>
        <p className="text-sm text-app-faint">
          No charges were applied. You can try again or choose a different plan.
        </p>
        <div className="flex flex-col gap-2 mt-4">
          <Link to="/checkout" className="btn-primary px-6 py-2.5">Back to checkout</Link>
          <Link to="/" className="text-sm text-accent hover:underline">Return home</Link>
        </div>
      </div>
    </div>
  )
}
