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
        className="relative p-2.5 rounded-xl hover:bg-slate-100 transition-colors"
        aria-label="Notifications"
      >
        <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 10-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5" />
          <path d="M9 17a3 3 0 006 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold
                           rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center ring-2 ring-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute right-0 mt-2 w-80 bg-white shadow-2xl rounded-2xl border border-slate-200/80 z-40 overflow-hidden" style={{ animation: 'slideUp 0.4s ease-out' }}>
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-brand-50 to-violet-50">
              <span className="font-semibold text-slate-900">Notifications</span>
              <button className="text-xs text-brand-600 hover:underline font-medium" onClick={markAll}>
                Mark all read
              </button>
            </div>
            <div className="max-h-96 overflow-auto divide-y divide-slate-100">
              {items.length === 0 && (
                <div className="p-6 text-sm text-slate-500 text-center">All caught up 🎉</div>
              )}
              {items.slice(0, 15).map(n => (
                <div key={n.id} className={`p-3.5 text-sm ${n.read ? 'bg-white' : 'bg-brand-50/50'}`}>
                  <div className="flex justify-between gap-2">
                    <Link
                      to={n.link || '/'}
                      onClick={() => { markRead(n.id); setOpen(false) }}
                      className="font-medium text-slate-900 hover:text-brand-600 line-clamp-2"
                    >
                      {n.title}
                    </Link>
                    <button onClick={() => remove(n.id)} className="text-red-400 hover:text-red-600 shrink-0 text-xs">
                      ✕
                    </button>
                  </div>
                  {n.body && <p className="text-slate-500 mt-1 line-clamp-2">{n.body}</p>}
                </div>
              ))}
            </div>
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="block p-3 text-center text-sm text-brand-600 font-medium border-t border-slate-100 hover:bg-slate-50"
            >
              View all notifications
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
