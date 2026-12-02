// Low-level HTTP helper: sends one of the app's actions to the endpoint configured for it.
// The browser always calls /api on its own domain: the Oseille server forwards to the API's base URL and adds
// the credentials from its environment (server/oseille.mjs).
// The config defaults to the one the app runs on; the setup page passes the one being edited to test it.
import { getActiveConfig, type ApiConfig } from '../apiConfig'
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

// /api + path, placeholders filled in.
export function buildPath(path: string, params: RequestOptions['params'] = {}): string {
  const filled = path.trim().replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = params[name]
    if (value === undefined) throw new Error(`Aucune valeur pour {${name}} dans le chemin ${path}`)
    return encodeURIComponent(String(value))
  })
  return `/api${filled.startsWith('/') ? '' : '/'}${filled}`
}

export async function request<T>(
  key: EndpointKey,
  options: RequestOptions = {},
  config: ApiConfig | null = getActiveConfig(),
): Promise<T> {
  const endpoint = config?.endpoints[key]
  if (!config || !endpoint?.path.trim()) throw new EndpointNotConfiguredError(key)

  const headers: Record<string, string> = { Accept: 'application/json' }
  // A config that is not the running one is being tested: tell the server which base URL to use (GET only).
  if (config !== getActiveConfig()) headers['X-Oseille-Target'] = config.baseUrl.trim()
  const sendsBody = options.body !== undefined && endpoint.method !== 'GET' && endpoint.method !== 'DELETE'
  if (sendsBody) headers['Content-Type'] = 'application/json'

  let response: Response
  try {
    response = await fetch(buildPath(endpoint.path, options.params), {
      method: endpoint.method,
      headers,
      body: sendsBody ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    throw new Error('Serveur Oseille injoignable. Vérifiez votre connexion.')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.message ?? `Erreur ${response.status}`)
  return data as T
}
