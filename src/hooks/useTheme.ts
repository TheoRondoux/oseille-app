import { useSyncExternalStore } from 'react'

export type ThemePreference = 'light' | 'dark' | 'auto'

const STORAGE_KEY = 'oseille.theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'
const THEME_COLORS = { light: '#f7fef9', dark: '#0c160f' }

function readPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'auto') return stored
  } catch {
    // Storage unavailable (private mode): fall back to the device setting.
  }
  return 'auto'
}

let preference = readPreference()
const listeners = new Set<() => void>()

// Puts the "dark" class on <html> and keeps the browser UI color (theme-color) in step with it.
function applyTheme() {
  const dark = preference === 'dark' || (preference === 'auto' && window.matchMedia(DARK_QUERY).matches)
  document.documentElement.classList.toggle('dark', dark)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? THEME_COLORS.dark : THEME_COLORS.light)
}

// Call once at startup: applies the saved theme and follows the device setting live while the preference is "auto".
export function initTheme() {
  applyTheme()
  window.matchMedia(DARK_QUERY).addEventListener('change', () => {
    if (preference === 'auto') applyTheme()
  })
}

function setPreference(next: ThemePreference) {
  preference = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Not persisted, still applied for this visit.
  }
  applyTheme()
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Theme preference: light, dark, or auto (follows the device). Saved on this device.
export function useTheme() {
  return { preference: useSyncExternalStore(subscribe, () => preference), setPreference }
}
