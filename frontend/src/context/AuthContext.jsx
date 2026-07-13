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
    api.get('/users/me', { timeout: 8000 })
      .then(r => { setUser(r.data); localStorage.setItem('th_user', JSON.stringify(r.data)) })
      .catch(() => {
        localStorage.removeItem('th_token')
        localStorage.removeItem('th_user')
        setUser(null)
      })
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
    return data.user
  }
  async function register(payload) {
    const { data } = await api.post('/auth/register', payload)
    persist(data)
    return data.user
  }
  async function googleLogin(credential) {
    const { data } = await api.post('/auth/google', { credential })
    persist(data)
    return data.user
  }
  function logout() {
    localStorage.removeItem('th_token')
    localStorage.removeItem('th_user')
    sessionStorage.removeItem('th_personal_pin')
    setUser(null)
  }

  function updateUser(next) {
    localStorage.setItem('th_user', JSON.stringify(next))
    setUser(next)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}
