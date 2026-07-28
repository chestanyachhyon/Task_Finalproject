import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api'

const api = axios.create({ baseURL })

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('th_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  const pin = sessionStorage.getItem('th_personal_pin')
  if (pin && (cfg.url?.includes('/personal-tasks') || cfg.url?.includes('/calendar') || cfg.url?.includes('/personal/'))) {
    cfg.headers['X-Personal-Pin'] = pin
  }
  return cfg
})

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && !err.config?.url?.includes('/auth/')) {
      localStorage.removeItem('th_token')
      localStorage.removeItem('th_user')
      if (window.location.pathname !== '/login') window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api
