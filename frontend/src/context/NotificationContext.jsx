import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import api from '../api/client'
import { useAuth } from './AuthContext'

const NotificationContext = createContext(null)
export const useNotifications = () => useContext(NotificationContext)

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [unread, setUnread] = useState(0)

  const refresh = useCallback(async () => {
    if (!user) return
    try {
      const { data } = await api.get('/notifications')
      setItems(data)
      setUnread(data.filter(n => !n.read).length)
    } catch {/* silent */}
  }, [user])

  useEffect(() => {
    if (!user) { setItems([]); setUnread(0); return }
    refresh()
    const id = setInterval(refresh, 30_000) // poll every 30 s
    return () => clearInterval(id)
  }, [user, refresh])

  async function markRead(id) {
    await api.patch(`/notifications/${id}/read`)
    refresh()
  }
  async function markAll() {
    await api.post('/notifications/read-all')
    refresh()
  }
  async function remove(id) {
    await api.delete(`/notifications/${id}`)
    refresh()
  }

  return (
    <NotificationContext.Provider value={{ items, unread, refresh, markRead, markAll, remove }}>
      {children}
    </NotificationContext.Provider>
  )
}
