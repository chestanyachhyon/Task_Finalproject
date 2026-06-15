import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { calculatePlanPrice, loginPathForCheckout } from '../utils/pricing'

function PricingAction({ teamSize, className, children }) {
  const quote = calculatePlanPrice(teamSize)
  const to = quote.requiresPayment ? loginPathForCheckout(teamSize) : '/login'
  return <Link to={to} className={className}>{children}</Link>
}

const pricingTiers = [
  {
    name: 'Free',
    users: '1–3 users',
    price: 'Rs. 0',
    period: '/month',
    highlight: false,
    defaultUsers: 3,
    features: ['Up to 3 team members', 'All core features', 'Kanban & calendar', 'Team chat'],
  },
  {
    name: 'Standard',
    users: '4–10 users',
    price: 'Rs. 4,000',
    period: '/month',
    highlight: true,
    defaultUsers: 5,
    features: ['Flat monthly rate', 'SRS auto-tickets', 'Delay alerts', 'Project invites'],
  },
  {
    name: 'Enterprise',
    users: '11+ users',
    price: 'Rs. 400',
    period: '/user/month',
    highlight: false,
    defaultUsers: 15,
    features: ['Pay per user', 'Scales with your team', 'Same full feature set', 'Priority support'],
  },
]

const features = [
  {
    title: 'Project Kanban',
    desc: 'Organize team work on drag-and-drop boards with priorities, assignees, and due dates.',
    icon: '📋',
  },
  {
    title: 'SRS → Auto tickets',
    desc: 'Import requirements from your SRS document and create prioritized tickets automatically.',
    icon: '🎫',
  },
  {
    title: 'Delay alerts',
    desc: 'Get notified when tickets are due soon or overdue so nothing slips through the cracks.',
    icon: '⏰',
  },
  {
    title: 'Team chat',
    desc: 'Discuss project updates in real-time group chat with instant notifications.',
    icon: '💬',
  },
  {
    title: 'Calendar view',
    desc: 'See all project and personal deadlines in one calendar at a glance.',
    icon: '📅',
  },
  {
    title: 'Personal tasks',
    desc: 'Keep private to-dos locked behind your PIN — separate from team projects.',
    icon: '🔒',
  },
]

export default function Landing() {
  const { user, loading } = useAuth()
  const [teamSize, setTeamSize] = useState(5)
  const quote = calculatePlanPrice(teamSize)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading…
      </div>
    )
  }
  if (user) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Nav */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="font-bold text-xl text-brand-700">TaskHub Pro</div>
          <div className="flex items-center gap-3">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-brand-600">
              Features
            </a>
            <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-brand-600">
              Pricing
            </a>
            <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-brand-600">
              Sign in
            </Link>
            <Link to="/login" className="btn-primary">
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 opacity-95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15),transparent_50%)]" />
        <div className="relative max-w-6xl mx-auto px-6 py-24 md:py-32 text-white">
          <p className="text-brand-100 text-sm font-medium tracking-wide uppercase mb-4">
            Team task management, simplified
          </p>
          <h1 className="text-4xl md:text-5xl font-bold leading-tight max-w-2xl">
            Plan projects, track deadlines, and ship faster together
          </h1>
          <p className="mt-6 text-lg text-brand-100 max-w-xl leading-relaxed">
            TaskHub Pro brings Kanban boards, SRS-driven ticket creation, team chat,
            calendar deadlines, and smart notifications into one workspace.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to="/login"
              className="inline-flex items-center px-6 py-3 rounded-lg bg-white text-brand-700 font-semibold hover:bg-brand-50 transition shadow-lg"
            >
              Start free — Sign in
            </Link>
            <a
              href="#features"
              className="inline-flex items-center px-6 py-3 rounded-lg border border-white/40 text-white font-medium hover:bg-white/10 transition"
            >
              Explore features
            </a>
            <a
              href="#pricing"
              className="inline-flex items-center px-6 py-3 rounded-lg border border-white/40 text-white font-medium hover:bg-white/10 transition"
            >
              View pricing
            </a>
          </div>
          <p className="mt-8 text-sm text-brand-200">
            Demo: demo@taskhub.local / demo1234
          </p>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-900">Simple, transparent pricing</h2>
            <p className="mt-3 text-slate-600 max-w-xl mx-auto">
              Pay based on your team size. Small teams start free — scale as you grow.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-14">
            {pricingTiers.map(tier => (
              <div
                key={tier.name}
                className={`rounded-xl border p-6 flex flex-col ${
                  tier.highlight
                    ? 'border-brand-500 ring-2 ring-brand-500 shadow-lg relative'
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                {tier.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-brand-600 text-white text-xs font-semibold">
                    Most popular
                  </span>
                )}
                <div className="text-sm font-medium text-slate-500">{tier.users}</div>
                <h3 className="text-xl font-bold text-slate-900 mt-1">{tier.name}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-brand-700">{tier.price}</span>
                  <span className="text-slate-500 text-sm">{tier.period}</span>
                </div>
                <ul className="mt-6 space-y-2 flex-1">
                  {tier.features.map(f => (
                    <li key={f} className="text-sm text-slate-600 flex items-start gap-2">
                      <span className="text-brand-600 mt-0.5">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <PricingAction
                  teamSize={tier.defaultUsers}
                  className={`mt-6 block text-center py-2.5 rounded-lg font-medium text-sm transition ${
                    tier.highlight ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  {tier.name === 'Free' ? 'Get started free' : 'Pay with eSewa'}
                </PricingAction>
              </div>
            ))}
          </div>

          {/* Price calculator */}
          <div className="card max-w-2xl mx-auto">
            <h3 className="font-semibold text-lg text-slate-900">Estimate your monthly cost</h3>
            <p className="text-sm text-slate-500 mt-1">
              Drag the slider to see which plan applies to your team.
            </p>

            <div className="mt-6">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-slate-600">Team size</span>
                <span className="font-semibold text-brand-700">{teamSize} users</span>
              </div>
              <input
                type="range"
                min={1}
                max={50}
                value={teamSize}
                onChange={e => setTeamSize(Number(e.target.value))}
                className="w-full accent-brand-600"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-1">
                <span>1</span>
                <span>50</span>
              </div>
            </div>

            <div className="mt-6 p-4 rounded-lg bg-brand-50 border border-brand-100">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-brand-600 uppercase tracking-wide">
                    {quote.plan} plan
                  </div>
                  <div className="text-2xl font-bold text-slate-900 mt-1">
                    {quote.price === 0 ? 'Free' : `${quote.label}/month`}
                  </div>
                  <div className="text-sm text-slate-600 mt-1">{quote.detail}</div>
                </div>
                <PricingAction
                  teamSize={teamSize}
                  className="btn-primary text-sm px-5 py-2.5"
                >
                  {quote.requiresPayment ? 'Pay with eSewa' : 'Start free'}
                </PricingAction>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-200 text-xs text-slate-500 space-y-1">
              <p><strong>≤ 3 users</strong> → Free plan</p>
              <p><strong>4–10 users</strong> → Rs. 4,000/month (flat)</p>
              <p><strong>&gt; 10 users</strong> → Rs. 400 × number of users per month</p>
              <p className="pt-2">Payments processed securely via <strong>eSewa ePay</strong>.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-slate-900">Everything your team needs</h2>
          <p className="mt-3 text-slate-600 max-w-xl mx-auto">
            From requirement documents to delivery — manage the full lifecycle without switching tools.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(f => (
            <div
              key={f.title}
              className="card hover:shadow-md hover:border-brand-200 transition group"
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-lg text-slate-900 group-hover:text-brand-700 transition">
                {f.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats strip */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            ['Kanban', 'Visual boards'],
            ['SRS import', 'Auto tickets'],
            ['Chat', 'Team messaging'],
            ['Alerts', 'Due & overdue'],
          ].map(([label, sub]) => (
            <div key={label}>
              <div className="text-2xl font-bold text-brand-600">{label}</div>
              <div className="text-sm text-slate-500 mt-1">{sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h2 className="text-3xl font-bold text-slate-900">Ready to organize your work?</h2>
        <p className="mt-3 text-slate-600">Create an account or sign in with the demo credentials.</p>
        <Link to="/login" className="btn-primary mt-8 inline-flex px-8 py-3 text-base">
          Go to sign in
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <span className="font-semibold text-brand-700">TaskHub Pro</span>
          <span>© {new Date().getFullYear()} TaskHub Pro — Final Project</span>
        </div>
      </footer>
    </div>
  )
}
