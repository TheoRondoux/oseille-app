// Display preferences (currency, date format). Saved in the Oseille server's config file, so every device shares
// them; in demo mode there is no server, so they stay on this device (localStorage).
import { useSyncExternalStore } from 'react'

export const CURRENCIES = ['EUR', 'USD'] as const
export type Currency = (typeof CURRENCIES)[number]

// text: "6 déc." · dmy: "06/12/2026" · iso: "2026-12-06"
export const DATE_FORMATS = ['text', 'dmy', 'iso'] as const
export type DateFormat = (typeof DATE_FORMATS)[number]

export interface Preferences {
  currency: Currency
  dateFormat: DateFormat
}

export const DEFAULT_PREFERENCES: Preferences = { currency: 'EUR', dateFormat: 'text' }

const DEMO_PREFERENCES_KEY = 'oseille.preferences'
const PREFERENCES_URL = '/oseille-config'

// Reads preferences from untrusted JSON: unknown or missing values fall back to the defaults.
export function parsePreferences(raw: unknown): Preferences {
  const source = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {}
  return {
    currency: CURRENCIES.find((c) => c === source.currency) ?? DEFAULT_PREFERENCES.currency,
    dateFormat: DATE_FORMATS.find((f) => f === source.dateFormat) ?? DEFAULT_PREFERENCES.dateFormat,
  }
}

export function readDemoPreferences(): Preferences {
  try {
    return parsePreferences(JSON.parse(localStorage.getItem(DEMO_PREFERENCES_KEY) ?? 'null'))
  } catch {
    return DEFAULT_PREFERENCES
  }
}

// PUT only carries the preferences: the server keeps the saved endpoints as they are.
export async function savePreferences(preferences: Preferences, demo: boolean): Promise<void> {
  if (demo) {
    localStorage.setItem(DEMO_PREFERENCES_KEY, JSON.stringify(preferences))
    return
  }
  const response = await fetch(PREFERENCES_URL, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ version: 1, preferences }),
  })
  if (!response.ok) {
    const data = await response.json().catch(() => null)
    throw new Error(data?.message ?? `Erreur ${response.status}`)
  }
}

// The preferences the app runs on, set at start-up (App) and read by the formatters (utils/format.ts).
let activePreferences: Preferences = DEFAULT_PREFERENCES
const listeners = new Set<() => void>()

export function getPreferences(): Preferences {
  return activePreferences
}

export function setPreferences(preferences: Preferences): void {
  activePreferences = preferences
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function usePreferences(): Preferences {
  return useSyncExternalStore(subscribe, getPreferences)
}
