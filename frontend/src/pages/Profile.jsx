import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { applyAppTheme } from '../utils/themeColors'
import api from '../api/client'
import toast from 'react-hot-toast'
import SectionNav from '../components/SectionNav'

const SECTIONS = [
  {
    id: 'profile',
    title: 'Profile',
    subtitle: 'Your identity & info',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    subtitle: 'Password & PIN',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    id: 'notifications',
    title: 'Notifications',
    subtitle: 'Alerts & reminders',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ),
  },
  {
    id: 'appearance',
    title: 'Appearance',
    subtitle: 'Theme & display',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
      </svg>
    ),
  },
  {
    id: 'privacy',
    title: 'Privacy',
    subtitle: 'Data & permissions',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
      </svg>
    ),
  },
]

export default function Profile() {
  const { user, logout, updateUser } = useAuth()
  const { prefs, updatePreferences } = useTheme()
  const [active, setActive] = useState('profile')
  const [profileName, setProfileName] = useState(user?.name || '')
  const [profileAvatar, setProfileAvatar] = useState(user?.avatarUrl || '')
  const [profileBusy, setProfileBusy] = useState(false)
  const [pinSet, setPinSet] = useState(false)
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [currentPin, setCurrentPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)

  const [customTheme, setCustomTheme] = useState('LIGHT')
  const [customLayout, setCustomLayout] = useState('COMFORTABLE')
  const [customWidgets, setCustomWidgets] = useState([])
  const [customColors, setCustomColors] = useState({})
  const [customAccent, setCustomAccent] = useState('#6366f1')
  const [customBusy, setCustomBusy] = useState(false)

  const WIDGET_OPTIONS = [
    { id: 'tasks', label: 'Tasks' },
    { id: 'habits', label: 'Habits' },
    { id: 'mood', label: 'Mood' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'streak', label: 'Streak' },
    { id: 'gamification', label: 'Gamification' },
  ]

  const COLOR_CATEGORIES = ['WORK', 'HOBBY', 'HEALTH', 'LEARNING', 'OTHER']

  useEffect(() => {
    if (prefs) {
      setCustomTheme(prefs.theme || 'DARK')
      setCustomLayout(prefs.dashboardLayout || 'COMFORTABLE')
      setCustomWidgets(prefs.widgets || [])
      setCustomColors(prefs.taskColors || {})
      setCustomAccent(prefs.taskColors?.ACCENT || prefs.taskColors?.WORK || '#6366f1')
    }
  }, [prefs])

  function previewTheme(patch) {
    applyAppTheme({
      theme: patch.theme ?? customTheme,
      taskColors: { ...customColors, ACCENT: patch.accent ?? customAccent, ...patch.taskColors },
    })
  }

  useEffect(() => {
    api.get('/users/me/personal-pin/status')
      .then(r => setPinSet(r.data.pinSet))
      .catch(() => {})
  }, [])

  async function saveProfile(e) {
    e.preventDefault()
    if (!profileName.trim()) {
      toast.error('Name cannot be empty')
      return
    }
    setProfileBusy(true)
    try {
      const { data } = await api.put('/users/me/profile', {
        name: profileName.trim(),
        avatarUrl: profileAvatar.trim(),
      })
      updateUser(data)
      toast.success('Profile saved')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile')
    } finally {
      setProfileBusy(false)
    }
  }

  async function updatePin(e) {
    e.preventDefault()
    if (pin !== confirmPin) {
      toast.error('PINs do not match')
      return
    }
    setBusy(true)
    try {
      await api.post('/users/me/personal-pin', {
        pin,
        currentPin: pinSet ? currentPin : undefined,
      })
      toast.success(pinSet ? 'PIN updated' : 'PIN set')
      sessionStorage.removeItem('th_personal_pin')
      setPinSet(true)
      setPin('')
      setConfirmPin('')
      setCurrentPin('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally { setBusy(false) }
  }

  async function changePassword(e) {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match')
      return
    }
    setPasswordBusy(true)
    try {
      await api.post('/users/me/password', {
        currentPassword,
        newPassword,
      })
      toast.success('Password updated')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally {
      setPasswordBusy(false)
    }
  }

  if (!user) return null

  return (
    <div className="max-w-5xl page-shell">
      <div>
        <h1 className="text-3xl font-bold text-app">Settings</h1>
        <p className="text-app-muted mt-1">Manage your account &amp; preferences</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 items-stretch lg:items-start w-full">
        <SectionNav sections={SECTIONS} active={active} onSelect={setActive} />

        <div className="flex-1 min-w-0 w-full">
          {active === 'profile' && (
            <div className="space-y-4">
              <div className="card space-y-5">
                <h2 className="text-lg font-semibold">Edit profile</h2>
                <div className="flex items-center gap-4">
                  {(profileAvatar || user.avatarUrl)
                    ? <img src={profileAvatar || user.avatarUrl} className="w-16 h-16 rounded-full object-cover ring-2 ring-brand-100" alt=""
                           onError={e => { e.currentTarget.style.display = 'none' }} />
                    : <div className="w-16 h-16 rounded-full bg-brand-600 text-white flex items-center justify-center text-xl">
                        {(profileName || user.email).charAt(0).toUpperCase()}
                      </div>}
                  <div>
                    <div className="text-lg font-semibold">{profileName || user.email}</div>
                    <div className="text-sm text-slate-500">{user.email}</div>
                  </div>
                </div>
                <form onSubmit={saveProfile} className="space-y-4">
                  <div>
                    <label className="label">Display name</label>
                    <input
                      className="input"
                      value={profileName}
                      onChange={e => setProfileName(e.target.value)}
                      required
                      maxLength={100}
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="label">Avatar URL (optional)</label>
                    <input
                      className="input"
                      type="url"
                      value={profileAvatar}
                      onChange={e => setProfileAvatar(e.target.value)}
                      placeholder="https://example.com/photo.jpg"
                    />
                    <p className="text-xs text-slate-400 mt-1">Paste a link to an image. Leave empty to use your initial.</p>
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <input className="input bg-slate-50 text-slate-500" value={user.email} disabled readOnly />
                    <p className="text-xs text-slate-400 mt-1">Email cannot be changed.</p>
                  </div>
                  <button type="submit" disabled={profileBusy} className="btn-primary">
                    {profileBusy ? 'Saving…' : 'Save changes'}
                  </button>
                </form>
              </div>

              <div className="card space-y-3">
                <h2 className="font-semibold">Account</h2>
                <div className="text-sm text-slate-600 space-y-1">
                  <p>Role: <span className="font-medium text-slate-800">{user.role}</span></p>
                  <p>Account type: <span className="font-medium text-slate-800">
                    {user.accountType === 'ORGANIZATION' ? 'Organization (team)' : 'Personal'}
                  </span></p>
                  {user.subscriptionPlan && (
                    <p>Plan: <span className="font-medium text-brand-600">{user.subscriptionPlan}</span>
                      {user.subscriptionTeamSize ? ` · ${user.subscriptionTeamSize} users` : ''}
                      {user.subscriptionExpiresAt && (
                        <> · until {new Date(user.subscriptionExpiresAt).toLocaleDateString()}</>
                      )}
                    </p>
                  )}
                </div>
                <Link to="/checkout" className="btn-secondary inline-flex">Upgrade / renew plan</Link>
              </div>
            </div>
          )}

          {active === 'security' && (
            <div className="space-y-4">
              <div className="card space-y-3">
                <h2 className="font-semibold">Password</h2>
                {user.hasPassword === false ? (
                  <p className="text-sm text-slate-600">
                    This account uses Google sign-in only. Use{' '}
                    <Link to="/forgot-password" className="text-brand-600 hover:underline">Forgot password</Link>
                    {' '}on the login page with your email to set a password for email login.
                  </p>
                ) : (
                  <>
                    <p className="text-sm text-slate-600">
                      Change your sign-in password. If you received a temporary password by email, enter it as the current password.
                    </p>
                    <form onSubmit={changePassword} className="space-y-3">
                      <div>
                        <label className="label">Current password</label>
                        <input
                          type="password"
                          className="input"
                          value={currentPassword}
                          onChange={e => setCurrentPassword(e.target.value)}
                          required
                          minLength={6}
                        />
                      </div>
                      <div>
                        <label className="label">New password</label>
                        <input
                          type="password"
                          className="input"
                          value={newPassword}
                          onChange={e => setNewPassword(e.target.value)}
                          required
                          minLength={6}
                        />
                      </div>
                      <div>
                        <label className="label">Confirm new password</label>
                        <input
                          type="password"
                          className="input"
                          value={confirmPassword}
                          onChange={e => setConfirmPassword(e.target.value)}
                          required
                          minLength={6}
                        />
                      </div>
                      <button type="submit" disabled={passwordBusy} className="btn-primary">
                        {passwordBusy ? '…' : 'Change password'}
                      </button>
                    </form>
                  </>
                )}
              </div>

              <div className="card space-y-3">
                <h2 className="font-semibold">Personal Tasks PIN</h2>
                <p className="text-sm text-slate-600">
                  {pinSet ? 'Change your 4–6 digit PIN for Personal Tasks.' : 'Set a PIN to lock Personal Tasks.'}
                </p>
                <form onSubmit={updatePin} className="space-y-3">
                  {pinSet && (
                    <div>
                      <label className="label">Current PIN</label>
                      <input type="password" inputMode="numeric" maxLength={6} className="input"
                             value={currentPin} onChange={e => setCurrentPin(e.target.value.replace(/\D/g, ''))}
                             required />
                    </div>
                  )}
                  <div>
                    <label className="label">{pinSet ? 'New PIN' : 'PIN'}</label>
                    <input type="password" inputMode="numeric" maxLength={6} className="input"
                           value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, ''))}
                           required minLength={4} />
                  </div>
                  <div>
                    <label className="label">Confirm PIN</label>
                    <input type="password" inputMode="numeric" maxLength={6} className="input"
                           value={confirmPin} onChange={e => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                           required minLength={4} />
                  </div>
                  <button type="submit" disabled={busy} className="btn-primary">
                    {busy ? '…' : pinSet ? 'Update PIN' : 'Set PIN'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {active === 'notifications' && (
            <div className="card space-y-4">
              <h2 className="text-lg font-semibold">Notifications</h2>
              <p className="text-sm text-slate-600">
                View and manage your in-app alerts for task assignments, comments, due dates, and reminders.
              </p>
              <Link to="/notifications" className="btn-primary inline-flex">
                Open notification center
              </Link>
            </div>
          )}

          {active === 'appearance' && (
            <div className="space-y-4">
              <div className="card space-y-5">
                <h2 className="text-lg font-semibold">Customization</h2>

                <div>
                  <label className="label">App accent color</label>
                  <p className="text-xs text-app-muted mb-2">Changes buttons, links, nav highlights &amp; charts across the whole app</p>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={customAccent}
                      onChange={e => {
                        const accent = e.target.value
                        setCustomAccent(accent)
                        previewTheme({ accent })
                      }}
                      className="w-12 h-12 rounded-lg cursor-pointer border-0"
                    />
                    <span className="text-sm font-mono text-app-muted">{customAccent}</span>
                  </div>
                </div>

                <div>
                  <label className="label">Theme</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['LIGHT', 'DARK', 'SYSTEM'].map(t => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          setCustomTheme(t)
                          previewTheme({ theme: t })
                        }}
                        className={customTheme === t ? 'btn-primary' : 'btn-secondary'}
                      >
                        {t.charAt(0) + t.slice(1).toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label">Dashboard layout</label>
                  <select
                    className="input"
                    value={customLayout}
                    onChange={e => setCustomLayout(e.target.value)}
                  >
                    <option value="COMPACT">Compact</option>
                    <option value="COMFORTABLE">Comfortable</option>
                    <option value="SPACIOUS">Spacious</option>
                  </select>
                </div>

                <div>
                  <label className="label">Widgets</label>
                  <div className="flex flex-wrap gap-2">
                    {WIDGET_OPTIONS.map(w => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setCustomWidgets(prev =>
                          prev.includes(w.id) ? prev.filter(x => x !== w.id) : [...prev, w.id]
                        )}
                        className={`badge px-3 py-1.5 cursor-pointer ${
                          customWidgets.includes(w.id) ? 'text-white' : 'text-app-muted'
                        }`}
                        style={customWidgets.includes(w.id)
                          ? { backgroundColor: 'var(--accent-hex)' }
                          : { backgroundColor: 'var(--app-hover)' }}
                      >
                        {w.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label">Task colors</label>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {COLOR_CATEGORIES.map(cat => (
                      <div key={cat} className="flex items-center gap-2">
                        <span className="text-sm w-20">{cat}</span>
                        <input
                          type="color"
                          value={customColors[cat] || '#64748b'}
                          onChange={e => setCustomColors(c => ({ ...c, [cat]: e.target.value }))}
                          className="w-10 h-10 rounded cursor-pointer border-0"
                        />
                        <span className="text-xs text-app-faint font-mono">{customColors[cat]}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={customBusy}
                  className="btn-primary"
                  onClick={async () => {
                    setCustomBusy(true)
                    try {
                      await updatePreferences({
                        theme: customTheme,
                        dashboardLayout: customLayout,
                        widgets: customWidgets,
                        taskColors: { ...customColors, ACCENT: customAccent },
                      })
                      toast.success('Customization saved')
                    } catch {
                      toast.error('Failed to save')
                    } finally { setCustomBusy(false) }
                  }}
                >
                  {customBusy ? 'Saving…' : 'Save customization'}
                </button>
              </div>
            </div>
          )}

          {active === 'privacy' && (
            <div className="card space-y-4">
              <h2 className="text-lg font-semibold">Privacy</h2>
              <p className="text-sm text-slate-600">
                Your personal tasks are protected by a PIN and are only visible to you.
                Organization data is shared with members of your team according to project permissions.
              </p>
              <div className="pt-2 border-t border-slate-200">
                <button onClick={logout} className="btn-danger">Sign out</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
