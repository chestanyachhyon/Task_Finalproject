import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { defaultHomePath } from '../utils/accountType'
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

const steps = [
  ['01', 'Create your workspace', 'Sign up free, or pay with eSewa for bigger teams. Get your org join code instantly.'],
  ['02', 'Invite your team', 'Share the join code or send email invites. Members land straight on your boards.'],
  ['03', 'Ship together', 'Import SRS tickets, track the Kanban, chat in project rooms, and never miss a deadline.'],
]

export default function Landing() {
  const { user, loading } = useAuth()
  const [teamSize, setTeamSize] = useState(5)
  const quote = calculatePlanPrice(teamSize)

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p className="text-slate-500 text-sm font-medium">Loading…</p>
      </div>
    )
  }
  if (user) return <Navigate to={defaultHomePath(user)} replace />

  return (
    <div className="min-h-screen bg-[#0b0918] text-slate-100">
      {/* Nav */}
      <header className="sticky top-0 z-20 border-b border-white/5 bg-[#0b0918]/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-white font-bold shadow-glow">
              T
            </div>
            <span className="font-bold text-lg text-white">TaskHub Pro</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-5">
            <a href="#features" className="hidden sm:block text-sm font-medium text-slate-400 hover:text-white transition">
              Features
            </a>
            <a href="#how" className="hidden sm:block text-sm font-medium text-slate-400 hover:text-white transition">
              How it works
            </a>
            <a href="#pricing" className="hidden sm:block text-sm font-medium text-slate-400 hover:text-white transition">
              Pricing
            </a>
            <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white transition px-3 py-2">
              Sign in
            </Link>
            <Link
              to="/login?mode=register"
              className="text-sm font-semibold px-4 py-2 rounded-xl bg-gradient-to-r from-brand-500 to-violet-600 text-white hover:opacity-90 transition shadow-glow"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full bg-violet-600/20 blur-[120px] pointer-events-none" />
        <div className="absolute top-40 -left-40 w-[400px] h-[400px] rounded-full bg-brand-500/10 blur-[100px] pointer-events-none" />
        <div className="absolute top-20 -right-40 w-[400px] h-[400px] rounded-full bg-fuchsia-500/10 blur-[100px] pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-6 pt-24 pb-28 md:pt-32 md:pb-36 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-xs font-medium mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            Jira-like project management, built for teams in Nepal
          </span>

          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight text-white max-w-3xl mx-auto">
            Plan, track & ship —{' '}
            <span className="bg-gradient-to-r from-brand-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              all in one workspace
            </span>
          </h1>

          <p className="mt-6 text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Kanban boards, SRS-driven ticket creation, team chat, org portal with
            leave &amp; progress tracking, and smart deadline alerts — without switching tools.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              to="/login?mode=register"
              className="inline-flex items-center px-7 py-3.5 rounded-xl bg-gradient-to-r from-brand-500 to-violet-600 text-white font-semibold hover:opacity-90 transition shadow-glow text-base"
            >
              Start free →
            </Link>
            <a
              href="#pricing"
              className="inline-flex items-center px-7 py-3.5 rounded-xl border border-white/15 text-slate-200 font-medium hover:bg-white/5 transition text-base"
            >
              View pricing
            </a>
          </div>

          <p className="mt-8 text-sm text-slate-500">
            Try the demo: <code className="text-violet-300">demo@taskhub.local</code> / <code className="text-violet-300">demo1234</code>
          </p>

          {/* Mini board preview */}
          <div className="mt-16 max-w-4xl mx-auto rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur p-4 md:p-6 shadow-2xl text-left">
            <div className="flex items-center gap-1.5 mb-4">
              <span className="w-3 h-3 rounded-full bg-red-400/70" />
              <span className="w-3 h-3 rounded-full bg-amber-400/70" />
              <span className="w-3 h-3 rounded-full bg-emerald-400/70" />
              <span className="ml-3 text-xs text-slate-500">taskhub.pro / projects / DEMO</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                ['TODO', ['Design login page', 'Write API docs'], 'bg-slate-400'],
                ['IN PROGRESS', ['Kanban drag & drop', 'eSewa checkout'], 'bg-brand-400'],
                ['IN REVIEW', ['Org portal roles'], 'bg-amber-400'],
                ['DONE', ['Google sign-in', 'SRS ticket import'], 'bg-emerald-400'],
              ].map(([col, cards, dot]) => (
                <div key={col} className="rounded-xl bg-white/[0.04] border border-white/5 p-3">
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`w-2 h-2 rounded-full ${dot}`} />
                    <span className="text-[11px] font-semibold tracking-wide text-slate-400">{col}</span>
                  </div>
                  <div className="space-y-2">
                    {cards.map(c => (
                      <div key={c} className="rounded-lg bg-[#171327] border border-white/5 px-3 py-2.5 text-xs text-slate-300">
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
      <section id="features" className="relative max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-white">Everything your team needs</h2>
          <p className="mt-3 text-slate-400 max-w-xl mx-auto">
            From requirement documents to delivery — manage the full lifecycle in one place.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(f => (
            <div
              key={f.title}
              className="group rounded-2xl border border-white/8 bg-white/[0.03] p-6 hover:bg-white/[0.06] hover:border-violet-500/30 transition duration-200"
            >
              <div className="w-12 h-12 rounded-xl bg-violet-500/15 flex items-center justify-center text-2xl mb-4">
                {f.icon}
              </div>
              <h3 className="font-semibold text-lg text-white group-hover:text-violet-300 transition">
                {f.title}
              </h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-y border-white/5 bg-white/[0.02]">
        <div className="max-w-6xl mx-auto px-6 py-24">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-white">Up and running in minutes</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map(([num, title, desc]) => (
              <div key={num} className="relative rounded-2xl border border-white/8 bg-[#12101c] p-6">
                <span className="text-5xl font-extrabold bg-gradient-to-br from-brand-400 to-violet-500 bg-clip-text text-transparent">
                  {num}
                </span>
                <h3 className="mt-4 font-semibold text-lg text-white">{title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-white">Simple, transparent pricing</h2>
          <p className="mt-3 text-slate-400 max-w-xl mx-auto">
            Pay based on your team size. Small teams start free — scale as you grow.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-14">
          {pricingTiers.map(tier => (
            <div
              key={tier.name}
              className={`relative rounded-2xl p-6 flex flex-col border transition ${
                tier.highlight
                  ? 'border-violet-500/60 bg-gradient-to-b from-violet-500/10 to-transparent shadow-glow'
                  : 'border-white/8 bg-white/[0.03]'
              }`}
            >
              {tier.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-brand-500 to-violet-600 text-white text-xs font-semibold">
                  Most popular
                </span>
              )}
              <div className="text-sm font-medium text-slate-500">{tier.users}</div>
              <h3 className="text-xl font-bold text-white mt-1">{tier.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-bold text-violet-300">{tier.price}</span>
                <span className="text-slate-500 text-sm">{tier.period}</span>
              </div>
              <ul className="mt-6 space-y-2.5 flex-1">
                {tier.features.map(f => (
                  <li key={f} className="text-sm text-slate-400 flex items-start gap-2">
                    <span className="text-violet-400 mt-0.5">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <PricingAction
                teamSize={tier.defaultUsers}
                className={`mt-6 block text-center py-2.5 rounded-xl font-medium text-sm transition ${
                  tier.highlight
                    ? 'bg-gradient-to-r from-brand-500 to-violet-600 text-white hover:opacity-90'
                    : 'border border-white/15 text-slate-200 hover:bg-white/5'
                }`}
              >
                {tier.name === 'Free' ? 'Get started free' : 'Pay with eSewa'}
              </PricingAction>
            </div>
          ))}
        </div>

        {/* Price calculator */}
        <div className="max-w-2xl mx-auto rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8">
          <h3 className="font-semibold text-lg text-white">Estimate your monthly cost</h3>
          <p className="text-sm text-slate-500 mt-1">
            Drag the slider to see which plan applies to your team.
          </p>

          <div className="mt-6">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-slate-400">Team size</span>
              <span className="font-semibold text-violet-300">{teamSize} users</span>
            </div>
            <input
              type="range"
              min={1}
              max={50}
              value={teamSize}
              onChange={e => setTeamSize(Number(e.target.value))}
              className="w-full accent-violet-500"
            />
            <div className="flex justify-between text-xs text-slate-600 mt-1">
              <span>1</span>
              <span>50</span>
            </div>
          </div>

          <div className="mt-6 p-5 rounded-xl bg-violet-500/10 border border-violet-500/25">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-violet-400 uppercase tracking-wide">
                  {quote.plan} plan
                </div>
                <div className="text-2xl font-bold text-white mt-1">
                  {quote.price === 0 ? 'Free' : `${quote.label}/month`}
                </div>
                <div className="text-sm text-slate-400 mt-1">{quote.detail}</div>
              </div>
              <PricingAction
                teamSize={teamSize}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-500 to-violet-600 text-white font-medium text-sm hover:opacity-90 transition"
              >
                {quote.requiresPayment ? 'Pay with eSewa' : 'Start free'}
              </PricingAction>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-white/10 text-xs text-slate-500 space-y-1">
            <p><strong className="text-slate-400">≤ 3 users</strong> → Free plan</p>
            <p><strong className="text-slate-400">4–10 users</strong> → Rs. 4,000/month (flat)</p>
            <p><strong className="text-slate-400">&gt; 10 users</strong> → Rs. 400 × number of users per month</p>
            <p className="pt-2">Payments processed securely via <strong className="text-slate-400">eSewa ePay</strong>.</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden border-t border-white/5">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-violet-900/20 pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-6 py-24 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white">Ready to organize your work?</h2>
          <p className="mt-3 text-slate-400">Create an account or sign in with the demo credentials.</p>
          <Link
            to="/login"
            className="mt-8 inline-flex items-center px-8 py-3.5 rounded-xl bg-gradient-to-r from-brand-500 to-violet-600 text-white font-semibold hover:opacity-90 transition shadow-glow text-base"
          >
            Go to sign in →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
              T
            </div>
            <span className="font-semibold text-slate-300">TaskHub Pro</span>
          </div>
          <span>© {new Date().getFullYear()} TaskHub Pro — Final Project</span>
        </div>
      </footer>
    </div>
  )
}
