import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/client'
import { applyAppTheme, getStoredTheme, resolveThemeMode } from '../utils/themeColors'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [prefs, setPrefs] = useState(null)
  const [theme, setThemeState] = useState(() => getStoredTheme())
  const [resolvedTheme, setResolvedTheme] = useState(() => resolveThemeMode(getStoredTheme()))

  useEffect(() => {
    const result = applyAppTheme({ theme: getStoredTheme(), taskColors: prefs?.taskColors })
    setThemeState(result.theme)
    setResolvedTheme(result.resolved)

    const token = localStorage.getItem('th_token')
    if (!token) return
    api.get('/personal/preferences')
      .then(r => {
        setPrefs(r.data)
        const next = applyAppTheme(r.data)
        setThemeState(next.theme)
        setResolvedTheme(next.resolved)
      })
      .catch(() => {
        const next = applyAppTheme({ theme: getStoredTheme() })
        setThemeState(next.theme)
        setResolvedTheme(next.resolved)
      })
  }, [])

  useEffect(() => {
    if (theme !== 'SYSTEM') return undefined
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      const next = applyAppTheme({ ...prefs, theme: 'SYSTEM', taskColors: prefs?.taskColors })
      setResolvedTheme(next.resolved)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [theme, prefs])

  function setTheme(nextTheme) {
    const merged = { ...prefs, theme: nextTheme, taskColors: prefs?.taskColors }
    const result = applyAppTheme(merged)
    setThemeState(result.theme)
    setResolvedTheme(result.resolved)
    setPrefs(prev => (prev ? { ...prev, theme: nextTheme } : { theme: nextTheme }))

    const token = localStorage.getItem('th_token')
    if (token) {
      api.put('/personal/preferences', { theme: nextTheme }).catch(() => {})
    }
  }

  function toggleTheme() {
    setTheme(resolvedTheme === 'DARK' ? 'LIGHT' : 'DARK')
  }

  async function updatePreferences(patch) {
    const { data } = await api.put('/personal/preferences', patch)
    const merged = { ...prefs, ...data, ...patch }
    setPrefs(merged)
    const result = applyAppTheme(merged)
    setThemeState(result.theme)
    setResolvedTheme(result.resolved)
    return data
  }

  return (
    <ThemeContext.Provider value={{
      prefs,
      setPrefs,
      updatePreferences,
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
      isDark: resolvedTheme === 'DARK',
    }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext) || {
    prefs: null,
    updatePreferences: async () => {},
    theme: 'DARK',
    resolvedTheme: 'DARK',
    setTheme: () => {},
    toggleTheme: () => {},
    isDark: true,
  }
}
