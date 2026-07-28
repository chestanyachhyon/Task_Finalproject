import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { defaultHomePath } from '../utils/accountType'
import { calculatePlanPrice, loginPathForCheckout } from '../utils/pricing'
import BrandLogo from '../components/BrandLogo'
import ThemeToggle from '../components/ThemeToggle'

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

const steps = [
  ['01', 'Create your workspace', 'Sign up free, or pay with eSewa for bigger teams. Get your org join code instantly.'],
  ['02', 'Invite your team', 'Share the join code or send email invites. Members land straight on your boards.'],
  ['03', 'Ship together', 'Import SRS tickets, track the Kanban, chat in project rooms, and never miss a deadline.'],
]

export default function Landing() {
  const { user, loading } = useAuth()
  const { isDark } = useTheme()
  const [teamSize, setTeamSize] = useState(15)
  const [showEstimator, setShowEstimator] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const quote = calculatePlanPrice(teamSize)

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p className="text-app-muted text-sm font-medium">Loading…</p>
      </div>
    )
  }
  if (user) return <Navigate to={defaultHomePath(user)} replace />

  const logoColor = isDark ? 'white' : 'accent'
  const logoText = isDark ? 'text-white text-base sm:text-lg' : 'text-slate-900 text-base sm:text-lg'

  return (
    <div className="landing-page min-h-screen overflow-x-hidden">
      {/* Nav */}
      <header className="lp-header sticky top-0 z-20 border-b backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <BrandLogo to="/" color={logoColor} size={36} withText textClassName={logoText} />
          <div className="flex items-center gap-1.5 sm:gap-3">
            <a href="#features" className="hidden md:block text-sm font-medium lp-muted hover:opacity-80 transition lp-link">
              Features
            </a>
            <a href="#how" className="hidden md:block text-sm font-medium lp-muted hover:opacity-80 transition lp-link">
              How it works
            </a>
            <a href="#pricing" className="hidden md:block text-sm font-medium lp-muted hover:opacity-80 transition lp-link">
              Pricing
            </a>
            <ThemeToggle />
            <Link
              to="/login?mode=register"
              data-testid="get-started"
              className="text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-brand-500 to-violet-600 text-white hover:opacity-90 transition shadow-glow whitespace-nowrap"
            >
              Get started
            </Link>
            <button
              type="button"
              className="md:hidden p-2 rounded-xl lp-muted hover:opacity-80"
              aria-label="Menu"
              onClick={() => setMobileNav(o => !o)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileNav ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
        {mobileNav && (
          <div className="md:hidden border-t lp-border px-4 py-3 space-y-1" style={{ backgroundColor: 'var(--lp-bg)' }}>
            {[
              ['#features', 'Features'],
              ['#how', 'How it works'],
              ['#pricing', 'Pricing'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileNav(false)}
                className="block px-3 py-2.5 rounded-xl text-sm lp-muted hover:opacity-90"
              >
                {label}
              </a>
            ))}
            <div className="px-3 pt-2 flex items-center justify-between">
              <span className="text-sm lp-faint">Theme</span>
              <ThemeToggle />
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full bg-violet-600/20 blur-[120px] pointer-events-none" />
        <div className="absolute top-40 -left-40 w-[400px] h-[400px] rounded-full bg-brand-500/10 blur-[100px] pointer-events-none" />
        <div className="absolute top-20 -right-40 w-[400px] h-[400px] rounded-full bg-fuchsia-500/10 blur-[100px] pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28 md:pt-32 md:pb-36 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold leading-tight tracking-tight lp-text max-w-3xl mx-auto">
            Plan, track & ship —{' '}
            <span className="bg-gradient-to-r from-brand-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              all in one workspace
            </span>
          </h1>

          <p className="mt-4 sm:mt-6 text-base sm:text-lg lp-muted max-w-2xl mx-auto leading-relaxed px-1">
            Kanban boards, SRS-driven ticket creation, team chat, org portal with
            leave &amp; progress tracking, and smart deadline alerts — without switching tools.
          </p>

          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4 px-2">
            <Link
              to="/login?mode=register"
              className="inline-flex items-center justify-center px-6 sm:px-7 py-3 sm:py-3.5 rounded-xl bg-gradient-to-r from-brand-500 to-violet-600 text-white font-semibold hover:opacity-90 transition shadow-glow text-sm sm:text-base"
            >
              Start free →
            </Link>
            <a
              href="#pricing"
              className="inline-flex items-center justify-center px-6 sm:px-7 py-3 sm:py-3.5 rounded-xl lp-btn-ghost font-medium transition text-sm sm:text-base"
            >
              View pricing
            </a>
          </div>

          <div className="mt-12 sm:mt-16 max-w-4xl mx-auto rounded-2xl border lp-card backdrop-blur p-3 sm:p-4 md:p-6 shadow-2xl text-left overflow-x-auto">
            <div className="flex items-center gap-1.5 mb-4">
              <span className="w-3 h-3 rounded-full bg-red-400/70" />
              <span className="w-3 h-3 rounded-full bg-amber-400/70" />
              <span className="w-3 h-3 rounded-full bg-emerald-400/70" />
              <span className="ml-3 text-xs lp-faint truncate">taskhub.pro / projects / DEMO</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 min-w-[280px]">
              {[
                ['TODO', ['Design login page', 'Write API docs'], 'bg-slate-400'],
                ['IN PROGRESS', ['Kanban drag & drop', 'eSewa checkout'], 'bg-brand-400'],
                ['IN REVIEW', ['Org portal roles'], 'bg-amber-400'],
                ['DONE', ['Google sign-in', 'SRS ticket import'], 'bg-emerald-400'],
              ].map(([col, cards, dot]) => (
                <div key={col} className="rounded-xl lp-elevated border p-3">
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`w-2 h-2 rounded-full ${dot}`} />
                    <span className="text-[11px] font-semibold tracking-wide lp-muted">{col}</span>
                  </div>
                  <div className="space-y-2">
                    {cards.map(c => (
                      <div key={c} className="rounded-lg lp-panel border px-3 py-2.5 text-xs lp-soft">
                        {c}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="text-center mb-10 sm:mb-14">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold lp-text">Everything your team needs</h2>
          <p className="mt-3 text-sm sm:text-base lp-muted max-w-xl mx-auto">
            From requirement documents to delivery — manage the full lifecycle in one place.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {features.map(f => (
            <div
              key={f.title}
              className="group rounded-2xl border lp-card p-6 hover:border-violet-500/30 transition duration-200"
            >
              <div className="w-12 h-12 rounded-xl bg-violet-500/15 flex items-center justify-center text-2xl mb-4">
                {f.icon}
              </div>
              <h3 className="font-semibold text-lg lp-text group-hover:text-violet-500 transition">
                {f.title}
              </h3>
              <p className="mt-2 text-sm lp-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-y lp-border" style={{ backgroundColor: 'color-mix(in srgb, var(--lp-text) 2%, transparent)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="text-center mb-10 sm:mb-14">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold lp-text">Up and running in minutes</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {steps.map(([num, title, desc]) => (
              <div key={num} className="relative rounded-2xl border lp-elevated p-6">
                <span className="text-5xl font-extrabold bg-gradient-to-br from-brand-400 to-violet-500 bg-clip-text text-transparent">
                  {num}
                </span>
                <h3 className="mt-4 font-semibold text-lg lp-text">{title}</h3>
                <p className="mt-2 text-sm lp-muted leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="text-center mb-10 sm:mb-14">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold lp-text">Simple, transparent pricing</h2>
          <p className="mt-3 text-sm sm:text-base lp-muted max-w-xl mx-auto">
            Pay based on your team size. Small teams start free — scale as you grow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-10 sm:mb-14">
          {pricingTiers.map(tier => {
            const isEnterprise = tier.name === 'Enterprise'
            const selected = isEnterprise && showEstimator
            return (
              <div
                key={tier.name}
                role={isEnterprise ? 'button' : undefined}
                tabIndex={isEnterprise ? 0 : undefined}
                onClick={isEnterprise ? () => {
                  setShowEstimator(true)
                  setTeamSize(tier.defaultUsers)
                  setTimeout(() => document.getElementById('estimate')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
                } : undefined}
                onKeyDown={isEnterprise ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setShowEstimator(true)
                    setTeamSize(tier.defaultUsers)
                    setTimeout(() => document.getElementById('estimate')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
                  }
                } : undefined}
                className={`relative rounded-2xl p-6 flex flex-col border transition ${
                  selected
                    ? 'border-violet-400 bg-gradient-to-b from-violet-500/15 to-transparent shadow-glow ring-1 ring-violet-400/40'
                    : tier.highlight
                      ? 'border-violet-500/60 bg-gradient-to-b from-violet-500/10 to-transparent shadow-glow'
                      : 'lp-card'
                } ${isEnterprise ? 'cursor-pointer hover:border-violet-500/50' : ''}`}
              >
                {tier.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-brand-500 to-violet-600 text-white text-xs font-semibold">
                    Most popular
                  </span>
                )}
                <div className="text-sm font-medium lp-faint">{tier.users}</div>
                <h3 className="text-xl font-bold lp-text mt-1">{tier.name}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-violet-500">{tier.price}</span>
                  <span className="lp-faint text-sm">{tier.period}</span>
                </div>
                <ul className="mt-6 space-y-2.5 flex-1">
                  {tier.features.map(f => (
                    <li key={f} className="text-sm lp-muted flex items-start gap-2">
                      <span className="text-violet-500 mt-0.5">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                {isEnterprise ? (
                  <button
                    type="button"
                    className="mt-6 block w-full text-center py-2.5 rounded-xl font-medium text-sm transition lp-btn-ghost"
                    onClick={(e) => {
                      e.stopPropagation()
                      setShowEstimator(true)
                      setTeamSize(tier.defaultUsers)
                      setTimeout(() => document.getElementById('estimate')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
                    }}
                  >
                    Estimate monthly cost
                  </button>
                ) : (
                  <PricingAction
                    teamSize={tier.defaultUsers}
                    className={`mt-6 block text-center py-2.5 rounded-xl font-medium text-sm transition ${
                      tier.highlight
                        ? 'bg-gradient-to-r from-brand-500 to-violet-600 text-white hover:opacity-90'
                        : 'lp-btn-ghost'
                    }`}
                  >
                    {tier.name === 'Free' ? 'Get started free' : 'Pay with eSewa'}
                  </PricingAction>
                )}
              </div>
            )
          })}
        </div>

        {showEstimator && (
          <div id="estimate" className="max-w-2xl mx-auto rounded-2xl border lp-card p-4 sm:p-6 md:p-8 scroll-mt-24">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-lg lp-text">Estimate your monthly cost</h3>
                <p className="text-sm lp-faint mt-1">
                  Enterprise plan — adjust team size to see your monthly total.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowEstimator(false)}
                className="lp-faint hover:opacity-80 text-sm shrink-0"
                aria-label="Close estimator"
              >
                ✕
              </button>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="lp-muted">Team size</span>
                <span className="font-semibold text-violet-500">{teamSize} users</span>
              </div>
              <input
                type="range"
                min={11}
                max={50}
                value={Math.max(11, teamSize)}
                onChange={e => setTeamSize(Number(e.target.value))}
                className="w-full accent-violet-500"
              />
              <div className="flex justify-between text-xs lp-faint mt-1">
                <span>11</span>
                <span>50</span>
              </div>
            </div>

            <div className="mt-6 p-5 rounded-xl bg-violet-500/10 border border-violet-500/25">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-violet-500 uppercase tracking-wide">
                    {quote.plan} plan
                  </div>
                  <div className="text-2xl font-bold lp-text mt-1">
                    {quote.price === 0 ? 'Free' : `${quote.label}/month`}
                  </div>
                  <div className="text-sm lp-muted mt-1">{quote.detail}</div>
                </div>
                <PricingAction
                  teamSize={teamSize}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-500 to-violet-600 text-white font-medium text-sm hover:opacity-90 transition"
                >
                  {quote.requiresPayment ? 'Pay with eSewa' : 'Start free'}
                </PricingAction>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t lp-border text-xs lp-faint space-y-1">
              <p><strong className="lp-muted">&gt; 10 users</strong> → Rs. 400 × number of users per month</p>
              <p className="pt-2">Payments processed securely via <strong className="lp-muted">eSewa ePay</strong>.</p>
            </div>
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden border-t lp-border">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-violet-500/10 pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold lp-text">Ready to organize your work?</h2>
          <p className="mt-3 text-sm sm:text-base lp-muted">Create an account to get started.</p>
          <Link
            to="/login"
            className="mt-8 inline-flex items-center px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl bg-gradient-to-r from-brand-500 to-violet-600 text-white font-semibold hover:opacity-90 transition shadow-glow text-sm sm:text-base"
          >
            Go to sign in →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="lp-footer border-t">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
            <div className="sm:col-span-2 lg:col-span-1">
              <BrandLogo color={logoColor} size={36} withText textClassName={logoText} />
              <p className="text-sm lp-faint leading-relaxed mt-4">
                Project management for teams — Kanban, SRS tickets, chat, and deadline alerts in one workspace.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold lp-text mb-3">Product</h4>
              <ul className="space-y-2 text-sm lp-faint">
                <li><a href="#features" className="lp-link transition">Features</a></li>
                <li><a href="#how" className="lp-link transition">How it works</a></li>
                <li><a href="#pricing" className="lp-link transition">Pricing</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold lp-text mb-3">Account</h4>
              <ul className="space-y-2 text-sm lp-faint">
                <li><Link to="/login" className="lp-link transition">Sign in</Link></li>
                <li><Link to="/login?mode=register" className="lp-link transition">Create account</Link></li>
                <li><Link to="/forgot-password" className="lp-link transition">Forgot password</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold lp-text mb-3">Plans</h4>
              <ul className="space-y-2 text-sm lp-faint">
                <li>Free — up to 3 users</li>
                <li>Standard — 4–10 users</li>
                <li>Enterprise — 11+ users</li>
                <li className="pt-1 opacity-70">Payments via eSewa ePay</li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
