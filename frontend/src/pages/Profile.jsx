import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user, logout } = useAuth()
  const [pinSet, setPinSet] = useState(false)
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [currentPin, setCurrentPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)

  useEffect(() => {
    api.get('/users/me/personal-pin/status')
      .then(r => setPinSet(r.data.pinSet))
      .catch(() => {})
  }, [])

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
            {user.subscriptionPlan && (
              <div className="text-xs text-brand-600 mt-1">
                Plan: {user.subscriptionPlan}
                {user.subscriptionTeamSize ? ` · ${user.subscriptionTeamSize} users` : ''}
                {user.subscriptionExpiresAt && (
                  <> · until {new Date(user.subscriptionExpiresAt).toLocaleDateString()}</>
                )}
              </div>
            )}
          </div>
        </div>
        <Link to="/checkout" className="btn-secondary text-center block">Upgrade / renew plan</Link>
        <button onClick={logout} className="btn-danger">Sign out</button>
      </div>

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
  )
}
