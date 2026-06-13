import { useState } from 'react'
import { useNotifications } from '../context/NotificationContext'
import { Link } from 'react-router-dom'

export default function NotificationBell() {
  const { items, unread, markRead, markAll, remove } = useNotifications()
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)}
              className="relative p-2 rounded-md hover:bg-slate-100"
              aria-label="Notifications">
        <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"
             viewBox="0 0 24 24">
          <path d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 10-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5"/>
          <path d="M9 17a3 3 0 006 0"/>
        </svg>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-600 text-white text-[10px]
                           rounded-full w-4 h-4 flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white shadow-lg rounded-lg border z-30">
          <div className="p-3 border-b flex justify-between items-center">
            <span className="font-medium">Notifications</span>
            <button className="text-xs text-brand-600 hover:underline" onClick={markAll}>
              Mark all read
            </button>
          </div>
          <div className="max-h-96 overflow-auto divide-y">
            {items.length === 0 && <div className="p-4 text-sm text-slate-500">All caught up</div>}
            {items.slice(0, 15).map(n => (
              <div key={n.id} className={`p-3 text-sm ${n.read ? 'bg-white' : 'bg-brand-50'}`}>
                <div className="flex justify-between gap-2">
                  <Link to={n.link || '/'} onClick={() => { markRead(n.id); setOpen(false) }}
                        className="font-medium text-slate-800 hover:underline flex-1">
                    {n.title}
                  </Link>
                  <button onClick={() => remove(n.id)}
                          className="text-slate-400 hover:text-red-600 text-xs">×</button>
                </div>
                {n.body && <div className="text-xs text-slate-600 mt-0.5">{n.body}</div>}
                <div className="text-[11px] text-slate-400 mt-1">
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
          <Link to="/notifications" onClick={() => setOpen(false)}
                className="block text-center p-2 text-sm text-brand-600 border-t hover:bg-slate-50">
            View all
          </Link>
        </div>
      )}
    </div>
  )
}
