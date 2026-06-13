import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user, logout } = useAuth()
  if (!user) return null
  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Profile</h1>
      <div className="card space-y-3">
        <div className="flex items-center gap-4">
          {user.avatarUrl
            ? <img src={user.avatarUrl} className="w-16 h-16 rounded-full" alt=""/>
            : <div className="w-16 h-16 rounded-full bg-brand-600 text-white flex items-center justify-center text-xl">
                {(user.name || user.email).charAt(0).toUpperCase()}
              </div>}
          <div>
            <div className="text-lg font-semibold">{user.name || user.email}</div>
            <div className="text-sm text-slate-500">{user.email}</div>
            <div className="text-xs text-slate-400 mt-1">Role: {user.role}</div>
          </div>
        </div>
        <button onClick={logout} className="btn-danger">Sign out</button>
      </div>
    </div>
  )
}
