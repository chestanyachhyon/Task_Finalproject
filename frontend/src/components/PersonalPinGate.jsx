import { useEffect, useState } from 'react'
import api from '../api/client'
import PersonalHub from '../pages/PersonalHub'
import toast from 'react-hot-toast'

const STORAGE_KEY = 'th_personal_pin'

export default function PersonalPinGate() {
  const [loading, setLoading] = useState(true)
  const [pinSet, setPinSet] = useState(false)
  const [unlocked, setUnlocked] = useState(false)
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [currentPin, setCurrentPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [showChangePin, setShowChangePin] = useState(false)

  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY)
    if (saved) setUnlocked(true)
    api.get('/users/me/personal-pin/status')
      .then(r => setPinSet(r.data.pinSet))
      .catch(() => toast.error('Could not load PIN status'))
      .finally(() => setLoading(false))
  }, [])

  function persistPin(value) {
    sessionStorage.setItem(STORAGE_KEY, value)
    setUnlocked(true)
    setPin('')
    setConfirmPin('')
    setCurrentPin('')
    setShowChangePin(false)
  }

  function lock() {
    sessionStorage.removeItem(STORAGE_KEY)
    setUnlocked(false)
    setPin('')
    toast.success('Personal tasks locked')
  }

  async function handleSetup(e) {
    e.preventDefault()
    if (pin !== confirmPin) {
      toast.error('PINs do not match')
      return
    }
    setBusy(true)
    try {
      await api.post('/users/me/personal-pin', {
        pin,
        currentPin: showChangePin ? currentPin : undefined,
      })
      toast.success(showChangePin ? 'PIN updated' : 'PIN set — personal tasks unlocked')
      setPinSet(true)
      persistPin(pin)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to set PIN')
    } finally { setBusy(false) }
  }

  async function handleUnlock(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await api.post('/users/me/personal-pin/verify', { pin })
      persistPin(pin)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Incorrect PIN')
    } finally { setBusy(false) }
  }

  if (loading) return <div className="text-slate-500">Loading…</div>

  if (unlocked) {
    return (
      <PersonalHub
        onLock={lock}
        onChangePin={() => { lock(); setShowChangePin(true) }}
      />
    )
  }

  const setupMode = !pinSet || showChangePin

  return (
    <div className="max-w-sm mx-auto mt-16">
      <div className="card text-center space-y-4">
        <div className="text-4xl">🔒</div>
        <h1 className="text-xl font-bold">Personal Tasks</h1>
        <p className="text-sm text-slate-600">
          {setupMode
            ? (showChangePin
                ? 'Enter your current PIN, then choose a new one. Each account has its own PIN.'
                : 'Create a 4–6 digit PIN for your account. You can use any code — each user sets their own.')
            : 'Enter your PIN to view your private tasks.'}
        </p>

        {setupMode ? (
          <form onSubmit={handleSetup} className="space-y-3 text-left">
            {showChangePin && (
              <div>
                <label className="label">Current PIN</label>
                <input type="password" inputMode="numeric" maxLength={6}
                       className="input text-center tracking-widest" placeholder="••••"
                       value={currentPin} onChange={e => setCurrentPin(e.target.value.replace(/\D/g, ''))}
                       required minLength={4} />
              </div>
            )}
            <div>
              <label className="label">{showChangePin ? 'New PIN' : 'Choose PIN'}</label>
              <input type="password" inputMode="numeric" maxLength={6}
                     data-testid="pin-input"
                     className="input text-center tracking-widest" placeholder="••••"
                     value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, ''))}
                     required minLength={4} />
            </div>
            <div>
              <label className="label">Confirm PIN</label>
              <input type="password" inputMode="numeric" maxLength={6}
                     data-testid="pin-confirm-input"
                     className="input text-center tracking-widest" placeholder="••••"
                     value={confirmPin} onChange={e => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                     required minLength={4} />
            </div>
            <button type="submit" disabled={busy} data-testid="set-pin-submit" className="btn-primary w-full">
              {busy ? '…' : showChangePin ? 'Update PIN & unlock' : 'Set PIN & continue'}
            </button>
            {showChangePin && (
              <button type="button" className="btn-secondary w-full"
                      onClick={() => { setShowChangePin(false); setCurrentPin(''); setPin(''); setConfirmPin('') }}>
                Cancel
              </button>
            )}
          </form>
        ) : (
          <form onSubmit={handleUnlock} className="space-y-3 text-left">
            <div>
              <label className="label">PIN</label>
              <input type="password" inputMode="numeric" maxLength={6}
                     data-testid="unlock-pin-input"
                     className="input text-center tracking-widest text-lg" placeholder="••••"
                     value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, ''))}
                     required minLength={4} autoFocus />
            </div>
            <button type="submit" disabled={busy} data-testid="unlock-pin-submit" className="btn-primary w-full">
              {busy ? '…' : 'Unlock'}
            </button>
            <button type="button" className="btn-secondary w-full text-sm"
                    onClick={() => setShowChangePin(true)}>
              Change PIN
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
