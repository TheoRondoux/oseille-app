// Connection to the user's API: base URL and endpoints. Stored by the Oseille server in a JSON file (a Docker
// volume in production, see server/oseille.mjs), so every device shares it. Entered on the setup page.
// The credentials are NOT part of it: they only live in the server's environment (OSEILLE_API_AUTH or
// OSEILLE_API_KEY), and the server adds them when it forwards /api to the API.
import { ENDPOINTS, HTTP_METHODS, getEndpoint, pathParams, type EndpointKey, type HttpMethod } from './endpoints'

export interface EndpointConfig {
  method: HttpMethod
  path: string // relative to baseUrl; may hold {placeholders}
}

export interface ApiConfig {
  baseUrl: string // absolute URL of the API, reached by the server
  endpoints: Partial<Record<EndpointKey, EndpointConfig>>
}

// How the server authenticates to the API (from its environment). Shown on the setup page, never the secret.
export interface ServerAuth {
  type: 'basic' | 'apiKey' | 'none'
  header: string | null // apiKey: the header the key is sent in
}

export interface ServerState {
  config: ApiConfig | null // null until a config has been saved
  auth: ServerAuth
  suggestedBaseUrl: string | null // prefill on first run (OSEILLE_API_BASE_URL)
  allowedOrigin: string | null // when set, the base URL must be on this origin (the credentials' API)
}

const CONFIG_URL = '/oseille-config'
const DEMO_KEY = 'oseille.demo'

// Endpoints of the reference contract (docs/connecter-mon-api.md).
export function defaultApiConfig(baseUrl = ''): ApiConfig {
  return {
    baseUrl,
    endpoints: Object.fromEntries(ENDPOINTS.map((e) => [e.key, { method: e.method, path: e.path }])),
  }
}

// ---- Validation ----

export interface ConfigErrors {
  baseUrl?: string
  endpoints?: Partial<Record<EndpointKey, string>>
}

export function validateBaseUrl(value: string): string | undefined {
  const url = value.trim()
  if (!url) return "L'URL de base est obligatoire."
  try {
    const { protocol } = new URL(url)
    if (protocol === 'http:' || protocol === 'https:') return undefined
  } catch {
    // falls through
  }
  return 'URL invalide : elle commence par https:// (ou http://).'
}

export function validateEndpoint(key: EndpointKey, endpoint: EndpointConfig | undefined): string | undefined {
  const definition = getEndpoint(key)
  if (!endpoint || !endpoint.path.trim()) return definition.required ? 'Chemin obligatoire.' : undefined
  if (!endpoint.path.trim().startsWith('/')) return 'Le chemin commence par /.'
  const allowed = definition.params.map((p) => p.name)
  const unknown = pathParams(endpoint.path).filter((name) => !allowed.includes(name))
  if (unknown.length) return `Paramètre inconnu : {${unknown[0]}}.`
  return undefined
}

export function validateConfig(config: ApiConfig, allowedOrigin: string | null = null): ConfigErrors {
  const errors: ConfigErrors = {}
  const baseUrl = validateBaseUrl(config.baseUrl)
  if (baseUrl) errors.baseUrl = baseUrl
  else if (allowedOrigin && new URL(config.baseUrl.trim()).origin !== allowedOrigin) {
    errors.baseUrl = `L'URL de base doit commencer par ${allowedOrigin} (défini sur le serveur).`
  }

  const endpoints: ConfigErrors['endpoints'] = {}
  for (const { key } of ENDPOINTS) {
    const error = validateEndpoint(key, config.endpoints[key])
    if (error) endpoints[key] = error
  }
  if (Object.keys(endpoints).length) errors.endpoints = endpoints
  return errors
}

export function hasErrors(errors: ConfigErrors): boolean {
  return Boolean(errors.baseUrl || errors.endpoints)
}

// The app can start once the base URL is valid and every required endpoint is set.
export function isConfigComplete(config: ApiConfig | null): config is ApiConfig {
  return config !== null && !hasErrors(validateConfig(config))
}

// ---- Parsing (server answers and imported files) ----

const isString = (value: unknown): value is string => typeof value === 'string'
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

// Reads a config from untrusted JSON. Unknown keys (credentials of older exports included) are dropped.
export function parseApiConfig(raw: unknown): ApiConfig | null {
  if (!isRecord(raw) || !isString(raw.baseUrl)) return null
  const endpoints: ApiConfig['endpoints'] = {}
  const rawEndpoints = isRecord(raw.endpoints) ? raw.endpoints : {}
  for (const { key } of ENDPOINTS) {
    const entry = rawEndpoints[key]
    if (!isRecord(entry) || !isString(entry.path)) continue
    const method = HTTP_METHODS.find((m) => m === entry.method) ?? getEndpoint(key).method
    endpoints[key] = { method, path: entry.path }
  }
  return { baseUrl: raw.baseUrl, endpoints }
}

// Same shape as the server's file, for the export.
export function toFile(config: ApiConfig) {
  return { version: 1, ...config }
}

// ---- Server ----

async function readJson(response: Response) {
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.message ?? `Erreur ${response.status}`)
  return data
}

export async function fetchServerState(): Promise<ServerState> {
  const data = await readJson(await fetch(CONFIG_URL, { headers: { Accept: 'application/json' } }))
  const auth = isRecord(data?.auth) ? data.auth : {}
  return {
    config: parseApiConfig(data?.config),
    auth: {
      type: auth.type === 'basic' || auth.type === 'apiKey' ? auth.type : 'none',
      header: isString(auth.header) ? auth.header : null,
    },
    suggestedBaseUrl: isString(data?.suggestedBaseUrl) ? data.suggestedBaseUrl : null,
    allowedOrigin: isString(data?.allowedOrigin) ? data.allowedOrigin : null,
  }
}

export async function saveServerConfig(config: ApiConfig): Promise<void> {
  await readJson(
    await fetch(CONFIG_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toFile({ ...config, baseUrl: config.baseUrl.trim() })),
    }),
  )
}

// The config the app runs on, set once at start-up (App) and read by every API call (http/client.ts).
let activeConfig: ApiConfig | null = null

export function setActiveConfig(config: ApiConfig | null): void {
  activeConfig = config
}

export function getActiveConfig(): ApiConfig | null {
  return activeConfig
}

// ---- Demo mode (this device only) ----

export function isDemoMode(): boolean {
  try {
    return localStorage.getItem(DEMO_KEY) === 'true'
  } catch {
    return false
  }
}

// One-way: the setup screens have no way back (see the "Mode démo" dialog). Clearing the site data resets it.
export function enableDemoMode(): void {
  localStorage.setItem(DEMO_KEY, 'true')
}
