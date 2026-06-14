import { Outlet, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import NotificationBell from './NotificationBell'

export default function Layout() {
  const { user, logout } = useAuth()

  const linkCls = ({ isActive }) =>
    `block px-3 py-2 rounded-md text-sm font-medium ${
      isActive ? 'bg-brand-600 text-white' : 'text-slate-700 hover:bg-slate-200'
    }`

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <div className="font-bold text-lg text-brand-700">TaskHub Pro</div>
          <div className="text-xs text-slate-500">{user?.email}</div>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          <NavLink to="/"             className={linkCls} end>Dashboard</NavLink>
          <NavLink to="/projects"     className={linkCls}>Projects</NavLink>
          <NavLink to="/personal"     className={linkCls}>Personal Tasks</NavLink>
          <NavLink to="/calendar"     className={linkCls}>Calendar</NavLink>
          <NavLink to="/notifications"className={linkCls}>Notifications</NavLink>
          <NavLink to="/profile"      className={linkCls}>Profile</NavLink>
        </nav>
        <button onClick={logout} className="m-2 btn-secondary">Logout</button>
      </aside>

      {/* Main */}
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
