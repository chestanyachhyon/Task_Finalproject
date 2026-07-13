import { useNotifications } from '../context/NotificationContext'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'

const TYPE_STYLES = {
  TASK_ASSIGNED: 'bg-blue-100 text-blue-700',
  COMMENT: 'bg-amber-100 text-amber-700',
  DUE_SOON: 'bg-orange-100 text-orange-700',
  OVERDUE: 'bg-red-100 text-red-700',
  STATUS_CHANGE: 'bg-violet-100 text-violet-700',
  REMINDER: 'bg-emerald-100 text-emerald-700',
}

export default function Notifications() {
  const { items, markRead, markAll, remove } = useNotifications()
  const unread = items.filter(n => !n.read).length

  return (
    <div className="page-shell">
      <PageHeader
        title="Notifications"
        subtitle={unread > 0 ? `${unread} unread alert${unread !== 1 ? 's' : ''}` : 'You are all caught up'}
        action={
          items.length > 0 && (
            <button className="btn-secondary" onClick={markAll}>Mark all read</button>
          )
        }
      />

      <div className="card p-0 overflow-hidden divide-y divide-slate-100">
        {items.length === 0 && (
          <div className="empty-state border-0 shadow-none">
            <div className="text-4xl mb-3">🔔</div>
            <p>No notifications yet.</p>
          </div>
        )}
        {items.map(n => (
          <div
            key={n.id}
            className={`p-4 transition-colors ${n.read ? 'bg-white' : 'bg-brand-50/60'}`}
          >
            <div className="flex justify-between gap-3 items-start">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    to={n.link || '/'}
                    onClick={() => markRead(n.id)}
                    className="font-semibold text-slate-900 hover:text-brand-600 transition"
                  >
                    {n.title}
                  </Link>
                  {n.type && (
                    <span className={`badge ${TYPE_STYLES[n.type] || 'bg-slate-100 text-slate-600'}`}>
                      {n.type.replace(/_/g, ' ')}
                    </span>
                  )}
                </div>
                {n.body && <p className="text-sm text-slate-600 mt-1.5">{n.body}</p>}
                <p className="text-xs text-slate-400 mt-2">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                {!n.read && (
                  <button onClick={() => markRead(n.id)} className="text-xs text-brand-600 hover:underline font-medium">
                    Read
                  </button>
                )}
                <button onClick={() => remove(n.id)} className="text-xs text-red-500 hover:underline font-medium">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
