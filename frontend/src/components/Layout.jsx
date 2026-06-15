import { useEffect, useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import NotificationBell from './NotificationBell'
import api from '../api/client'

export default function Layout() {
  const { user, logout } = useAuth()
  const [pendingInvites, setPendingInvites] = useState(0)

  useEffect(() => {
    api.get('/invites/mine/count')
      .then(r => setPendingInvites(r.data.count || 0))
      .catch(() => setPendingInvites(0))
  }, [])

  const linkCls = ({ isActive }) =>
    `block px-3 py-2 rounded-md text-sm font-medium ${
      isActive ? 'bg-brand-600 text-white' : 'text-slate-700 hover:bg-slate-200'
    }`

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <div className="font-bold text-lg text-brand-700">TaskHub Pro</div>
          <div className="text-xs text-slate-500">{user?.email}</div>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          <NavLink to="/dashboard"      className={linkCls}>Dashboard</NavLink>
          <NavLink to="/projects"       className={linkCls}>Projects</NavLink>
          {pendingInvites > 0 && (
            <NavLink to="/invites" className={linkCls}>
              Invites
              <span className="ml-1 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-full bg-amber-500 text-white text-xs">
                {pendingInvites}
              </span>
            </NavLink>
          )}
          <NavLink to="/personal"       className={linkCls}>Personal Tasks</NavLink>
          <NavLink to="/calendar"       className={linkCls}>Calendar</NavLink>
          <NavLink to="/notifications"  className={linkCls}>Notifications</NavLink>
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className={linkCls}>Admin Panel</NavLink>
          )}
          <NavLink to="/profile"        className={linkCls}>Profile</NavLink>
        </nav>
        <button onClick={logout} className="m-2 btn-secondary">Logout</button>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
          <div className="font-medium">Welcome, {user?.name || user?.email}</div>
          <NotificationBell />
        </header>
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
