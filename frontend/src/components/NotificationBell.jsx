import { useState } from 'react'
import { useNotifications } from '../context/NotificationContext'
import { Link } from 'react-router-dom'

export default function NotificationBell() {
  const { items, unread, markRead, markAll, remove } = useNotifications()
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="relative p-2.5 rounded-xl text-app-muted hover:text-app transition-colors"
        style={{ backgroundColor: 'transparent' }}
        onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--app-hover)' }}
        onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent' }}
        aria-label="Notifications"
      >
        <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 10-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5" />
          <path d="M9 17a3 3 0 006 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold
                           rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center ring-2 ring-[var(--app-bg-muted)]">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-1.5rem))] card shadow-2xl z-40 overflow-hidden !p-0" style={{ animation: 'slideUp 0.4s ease-out' }}>
            <div className="p-4 border-b border-app flex justify-between items-center" style={{ backgroundColor: 'color-mix(in srgb, var(--accent-hex) 10%, var(--app-surface))' }}>
              <span className="font-semibold text-app">Notifications</span>
              <button className="text-xs text-accent hover:underline font-medium" onClick={markAll}>
                Mark all read
              </button>
            </div>
            <div className="max-h-96 overflow-auto divide-y" style={{ borderColor: 'var(--app-border-subtle)' }}>
              {items.length === 0 && (
                <div className="p-6 text-sm text-app-muted text-center">All caught up 🎉</div>
              )}
              {items.slice(0, 15).map(n => (
                <div
                  key={n.id}
                  className="p-3.5 text-sm"
                  style={{
                    backgroundColor: n.read
                      ? 'var(--app-surface)'
                      : 'color-mix(in srgb, var(--accent-hex) 8%, var(--app-surface))',
                  }}
                >
                  <div className="flex justify-between gap-2">
                    <Link
                      to={n.link || '/'}
                      onClick={() => { markRead(n.id); setOpen(false) }}
                      className="font-medium text-app hover:text-accent line-clamp-2"
                    >
                      {n.title}
                    </Link>
                    <button onClick={() => remove(n.id)} className="text-red-400 hover:text-red-600 shrink-0 text-xs">
                      ✕
                    </button>
                  </div>
                  {n.body && <p className="text-app-muted mt-1 line-clamp-2">{n.body}</p>}
                </div>
              ))}
            </div>
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="block p-3 text-center text-sm text-accent font-medium border-t border-app hover:opacity-90"
            >
              View all notifications
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
