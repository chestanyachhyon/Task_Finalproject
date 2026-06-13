import { useNotifications } from '../context/NotificationContext'
import { Link } from 'react-router-dom'

export default function Notifications() {
  const { items, markRead, markAll, remove } = useNotifications()
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <button className="btn-secondary" onClick={markAll}>Mark all read</button>
      </div>

      <div className="card divide-y">
        {items.length === 0 && <div className="p-4 text-slate-500">No notifications.</div>}
        {items.map(n => (
          <div key={n.id} className={`p-4 ${n.read ? '' : 'bg-brand-50'}`}>
            <div className="flex justify-between gap-2">
              <Link to={n.link || '/'} onClick={() => markRead(n.id)}
                    className="font-medium hover:underline">{n.title}</Link>
              <div className="flex gap-2 text-xs">
                {!n.read && <button onClick={() => markRead(n.id)}
                                    className="text-brand-600">Mark read</button>}
                <button onClick={() => remove(n.id)} className="text-red-500">Delete</button>
              </div>
            </div>
            {n.body && <div className="text-sm text-slate-600 mt-1">{n.body}</div>}
            <div className="text-xs text-slate-400 mt-1">
              {n.type} · {new Date(n.createdAt).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
