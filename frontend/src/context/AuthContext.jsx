import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/client'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('th_user') || 'null') } catch { return null }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('th_token')
    if (!token) { setLoading(false); return }
    api.get('/users/me')
      .then(r => { setUser(r.data); localStorage.setItem('th_user', JSON.stringify(r.data)) })
      .catch(() => logout())
      .finally(() => setLoading(false))
  }, [])

  function persist(data) {
    localStorage.setItem('th_token', data.token)
    localStorage.setItem('th_user', JSON.stringify(data.user))
    setUser(data.user)
  }

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password })
    persist(data)
  }
  async function register(email, password, name) {
    const { data } = await api.post('/auth/register', { email, password, name })
    persist(data)
  }
  async function googleLogin(credential) {
    const { data } = await api.post('/auth/google', { credential })
    persist(data)
  }
  function logout() {
    localStorage.removeItem('th_token')
    localStorage.removeItem('th_user')
    sessionStorage.removeItem('th_personal_pin')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
