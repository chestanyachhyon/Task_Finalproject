import { useEffect, useState } from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import NotificationBell from './NotificationBell'
import api from '../api/client'

const TASK_PATHS = [
  '/dashboard',
  '/projects',
  '/organization',
  '/invites',
  '/personal',
  '/calendar',
  '/notifications',
  '/checkout',
]

function isTaskPath(pathname) {
  return TASK_PATHS.some(p => pathname === p || pathname.startsWith(p + '/'))
}

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [pendingInvites, setPendingInvites] = useState(0)
  const [tasksOpen, setTasksOpen] = useState(() => isTaskPath(location.pathname))

  useEffect(() => {
    api.get('/invites/mine/count')
      .then(r => setPendingInvites(r.data.count || 0))
      .catch(() => setPendingInvites(0))
  }, [])

  useEffect(() => {
    if (isTaskPath(location.pathname)) setTasksOpen(true)
  }, [location.pathname])

  const linkCls = ({ isActive }) =>
    `block px-3 py-2 rounded-md text-sm font-medium ${
      isActive ? 'bg-brand-600 text-white' : 'text-slate-700 hover:bg-slate-200'
    }`

  const subLinkCls = ({ isActive }) =>
    `block pl-8 pr-3 py-2 rounded-md text-sm font-medium ${
      isActive ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-200'
    }`

  const taskGroupActive = isTaskPath(location.pathname)

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <div className="font-bold text-lg text-brand-700">TaskHub Pro</div>
          <div className="text-xs text-slate-500">{user?.email}</div>
        </div>

        <nav className="flex-1 p-2 flex flex-col min-h-0">
          {user?.role === 'ADMIN' && (
            <div className="mb-3 pb-3 border-b border-slate-200">
              <NavLink to="/admin" className={linkCls}>Admin Panel</NavLink>
            </div>
          )}

          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => setTasksOpen(open => !open)}
              aria-expanded={tasksOpen}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-semibold text-left ${
                taskGroupActive && !tasksOpen
                  ? 'bg-brand-50 text-brand-800'
                  : 'text-slate-800 hover:bg-slate-100'
              }`}
            >
              <span>Tasks</span>
              <span
                className={`text-slate-400 text-xs transition-transform ${tasksOpen ? 'rotate-90' : ''}`}
                aria-hidden
              >
                ▶
              </span>
            </button>

            {tasksOpen && (
              <div className="space-y-0.5 pb-1">
                <NavLink to="/dashboard" className={subLinkCls}>Dashboard</NavLink>
                <NavLink to="/projects" className={subLinkCls}>Projects</NavLink>
                {(user?.orgRole || user?.canAccessOrganization) && (
                  <NavLink to="/organization" className={subLinkCls}>
                    {user?.canAccessOrganization ? 'Organization' : 'Org Portal'}
                  </NavLink>
                )}
                {(user?.canAccessOrganization || pendingInvites > 0) && (
                  <NavLink to="/invites" className={subLinkCls}>
                    Invites
                    {pendingInvites > 0 && (
                      <span className="ml-1 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 rounded-full bg-amber-500 text-white text-xs">
                        {pendingInvites}
                      </span>
                    )}
                  </NavLink>
                )}
                <NavLink to="/personal" className={subLinkCls}>Personal Tasks</NavLink>
                <NavLink to="/calendar" className={subLinkCls}>Calendar</NavLink>
                <NavLink to="/notifications" className={subLinkCls}>Notifications</NavLink>
              </div>
            )}
          </div>

          <div className="mt-2">
            <NavLink to="/profile" className={linkCls}>Profile</NavLink>
          </div>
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
