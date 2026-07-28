const DEFAULT_ACCENT = '#6366f1'
export const THEME_STORAGE_KEY = 'th_theme'

export function hexToRgb(hex) {
  const raw = (hex || DEFAULT_ACCENT).replace('#', '')
  const full = raw.length === 3 ? raw.split('').map(c => c + c).join('') : raw
  const n = parseInt(full, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export function resolveAccent(taskColors) {
  return taskColors?.ACCENT || taskColors?.WORK || DEFAULT_ACCENT
}

export function getStoredTheme() {
  try {
    const t = localStorage.getItem(THEME_STORAGE_KEY)
    if (t === 'LIGHT' || t === 'DARK' || t === 'SYSTEM') return t
  } catch {
    // ignore
  }
  return 'DARK'
}

export function resolveThemeMode(theme) {
  const mode = theme || getStoredTheme()
  if (mode === 'SYSTEM') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'DARK' : 'LIGHT'
  }
  return mode === 'LIGHT' ? 'LIGHT' : 'DARK'
}

export function applyAppTheme(prefs) {
  const root = document.documentElement
  const theme = prefs?.theme || getStoredTheme()
  const resolved = resolveThemeMode(theme)

  root.classList.remove('theme-light', 'theme-dark')
  root.classList.add(resolved === 'LIGHT' ? 'theme-light' : 'theme-dark')
  root.dataset.theme = resolved.toLowerCase()

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // ignore
  }

  const accent = resolveAccent(prefs?.taskColors)
  const { r, g, b } = hexToRgb(accent)
  root.style.setProperty('--accent-hex', accent)
  root.style.setProperty('--accent', `${r} ${g} ${b}`)

  return { theme, resolved }
}
