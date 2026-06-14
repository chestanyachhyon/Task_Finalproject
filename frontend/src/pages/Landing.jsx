import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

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
          </div>
          <p className="mt-8 text-sm text-brand-200">
            Demo: demo@taskhub.local / demo1234
          </p>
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
