// Low-level HTTP helper: sends one of the app's actions to the endpoint the user configured for it.
// The config defaults to the one saved in this browser; the setup page passes the one being edited to test it.
import { loadApiConfig, type ApiConfig, type AuthConfig } from '../apiConfig'
import { getEndpoint, type EndpointKey } from '../endpoints'

export class EndpointNotConfiguredError extends Error {
  constructor(key: EndpointKey) {
    super(`L'endpoint « ${getEndpoint(key).label} » n'est pas configuré. Ajoutez-le dans Paramètres › API.`)
    this.name = 'EndpointNotConfiguredError'
  }
}

export interface RequestOptions {
  params?: Record<string, string | number> // values of the {placeholders} of the path
  body?: unknown // sent as JSON, except for GET and DELETE
}

// Base URL + path, placeholders filled in. A base on this domain ("/api/…") is resolved against the page.
export function buildUrl(baseUrl: string, path: string, params: RequestOptions['params'] = {}): URL {
  const filled = path.trim().replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = params[name]
    if (value === undefined) throw new Error(`Aucune valeur pour {${name}} dans le chemin ${path}`)
    return encodeURIComponent(String(value))
  })
  const base = baseUrl.trim().replace(/\/+$/, '')
  return new URL(`${base}${filled.startsWith('/') ? '' : '/'}${filled}`, window.location.origin)
}

function base64(text: string): string {
  return btoa(String.fromCharCode(...new TextEncoder().encode(text)))
}

function applyAuth(auth: AuthConfig, url: URL, headers: Record<string, string>): void {
  if (auth.type === 'basic') headers.Authorization = `Basic ${base64(`${auth.username}:${auth.password}`)}`
  if (auth.type === 'apiKey') {
    if (auth.keyLocation === 'query') url.searchParams.set(auth.keyName.trim(), auth.key)
    else headers[auth.keyName.trim()] = auth.key
  }
}

export async function request<T>(
  key: EndpointKey,
  options: RequestOptions = {},
  config: ApiConfig | null = loadApiConfig(),
): Promise<T> {
  const endpoint = config?.endpoints[key]
  if (!config || !endpoint?.path.trim()) throw new EndpointNotConfiguredError(key)

  const url = buildUrl(config.baseUrl, endpoint.path, options.params)
  const headers: Record<string, string> = { Accept: 'application/json' }
  applyAuth(config.auth, url, headers)
  const sendsBody = options.body !== undefined && endpoint.method !== 'GET' && endpoint.method !== 'DELETE'
  if (sendsBody) headers['Content-Type'] = 'application/json'

  let response: Response
  try {
    response = await fetch(url, {
      method: endpoint.method,
      headers,
      body: sendsBody ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    // fetch only rejects on network errors, CORS refusals included: the browser hides which one it was.
    throw new Error(`API injoignable (${url.host}). Vérifiez l'URL, et que l'API autorise cette origine (CORS).`)
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.message ?? `Erreur ${response.status}`)
  return data as T
}
