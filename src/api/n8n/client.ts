// Low-level HTTP helper for the n8n webhooks.
// The browser only calls /api on its own domain: nginx (or the Vite dev proxy) forwards to n8n and adds
// the Basic auth header, so no credentials ever reach the front.
import { config } from '../../config'

const API_BASE = config.apiBaseUrl || '/api'

// Every n8n webhook of the app lives under /oseille: callers pass the path without it (e.g. '/spendings').
const API_PREFIX = '/oseille'

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${API_PREFIX}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      // Tells an auth proxy (e.g. Authelia) to answer 401 instead of redirecting to its login page,
      // which would break out of the standalone home-screen app on iOS.
      'X-Requested-With': 'XMLHttpRequest',
      ...init?.headers,
    },
  })
  if (response.status === 401) {
    throw new Error('Session expirée : recharge la page pour te reconnecter.')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.message ?? `Erreur ${response.status}`)
  return data as T
}
