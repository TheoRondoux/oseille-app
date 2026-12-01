// Low-level HTTP helper for the n8n webhooks.
// The browser only calls /api on its own domain: nginx (or the Vite dev proxy) forwards to n8n and adds
// the Basic auth header, so no credentials ever reach the front.
import { config } from '../../config'

const API_BASE = config.apiBaseUrl || '/api'

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.message ?? `Erreur ${response.status}`)
  return data as T
}
