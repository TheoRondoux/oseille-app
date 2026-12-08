// Connection to the user's API: the endpoints, entered on the setup page and stored by the Oseille server in a
// JSON file (a Docker volume in production, see server/oseille.mjs), so every device shares it.
// The base URL and the credentials are NOT part of it: they only live in the server's environment
// (OSEILLE_API_BASE_URL, OSEILLE_API_AUTH or OSEILLE_API_KEY), and the server uses them when it forwards /api.
import { parsePreferences, type Preferences } from './preferences'
import { ENDPOINTS, HTTP_METHODS, getEndpoint, pathParams, type EndpointKey, type HttpMethod } from './endpoints'

export interface EndpointConfig {
  method: HttpMethod
  path: string // relative to the base URL; may hold {placeholders}
}

export interface ApiConfig {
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
  baseUrl: string | null // OSEILLE_API_BASE_URL; null when unset (the API cannot be reached)
  preferences: Preferences // display preferences, shared by every device
}

const CONFIG_URL = '/oseille-config'
const DEMO_KEY = 'oseille.demo'

// Endpoints of the reference contract (docs/connecter-mon-api.md).
export function defaultApiConfig(): ApiConfig {
  return {
    endpoints: Object.fromEntries(ENDPOINTS.map((e) => [e.key, { method: e.method, path: e.path }])),
  }
}

// ---- Validation ----

export interface ConfigErrors {
  endpoints?: Partial<Record<EndpointKey, string>>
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

export function validateConfig(config: ApiConfig): ConfigErrors {
  const errors: ConfigErrors = {}

  const endpoints: ConfigErrors['endpoints'] = {}
  for (const { key } of ENDPOINTS) {
    const error = validateEndpoint(key, config.endpoints[key])
    if (error) endpoints[key] = error
  }
  if (Object.keys(endpoints).length) errors.endpoints = endpoints
  return errors
}

export function hasErrors(errors: ConfigErrors): boolean {
  return Boolean(errors.endpoints)
}

// The app can start once every required endpoint is set (and the server has a base URL, see App).
export function isConfigComplete(config: ApiConfig | null): config is ApiConfig {
  return config !== null && !hasErrors(validateConfig(config))
}

// ---- Parsing (server answers and imported files) ----

const isString = (value: unknown): value is string => typeof value === 'string'
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

// Reads a config from untrusted JSON. Unknown keys (base URL and credentials of older exports included) are
// dropped.
export function parseApiConfig(raw: unknown): ApiConfig | null {
  if (!isRecord(raw) || !isRecord(raw.endpoints)) return null
  const endpoints: ApiConfig['endpoints'] = {}
  const rawEndpoints = raw.endpoints
  for (const { key } of ENDPOINTS) {
    const entry = rawEndpoints[key]
    if (!isRecord(entry) || !isString(entry.path)) continue
    const method = HTTP_METHODS.find((m) => m === entry.method) ?? getEndpoint(key).method
    endpoints[key] = { method, path: entry.path }
  }
  return { endpoints }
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
    baseUrl: isString(data?.baseUrl) ? data.baseUrl : null,
    preferences: parsePreferences(isRecord(data?.config) ? data.config.preferences : null),
  }
}

export async function saveServerConfig(config: ApiConfig): Promise<void> {
  await readJson(
    await fetch(CONFIG_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toFile(config)),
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
