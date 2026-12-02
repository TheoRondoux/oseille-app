// Connection to the user's API: base URL, authentication and endpoints, entered on the setup page and saved in
// this browser (localStorage). The credentials live there too: anyone with access to this browser profile can
// read them. To keep them off the browser, point the base URL at the /api proxy and leave authentication off
// (see docs/connecter-mon-api.md).
import { config as runtimeConfig } from '../config'
import { ENDPOINTS, HTTP_METHODS, getEndpoint, pathParams, type EndpointKey, type HttpMethod } from './endpoints'

export type AuthType = 'basic' | 'apiKey' | 'none'
export type ApiKeyLocation = 'header' | 'query'

export interface AuthConfig {
  type: AuthType
  username: string // basic
  password: string // basic
  keyName: string // apiKey: header name, or query parameter name
  keyLocation: ApiKeyLocation // apiKey
  key: string // apiKey
}

export interface EndpointConfig {
  method: HttpMethod
  path: string // relative to baseUrl; may hold {placeholders}
}

export interface ApiConfig {
  baseUrl: string // absolute (https://…) or on this domain (/api/…)
  auth: AuthConfig
  endpoints: Partial<Record<EndpointKey, EndpointConfig>>
}

const CONFIG_KEY = 'oseille.api-config'
const DEMO_KEY = 'oseille.demo'
const CONFIG_VERSION = 1

// Prefill of the setup page: the config provided by the server (OSEILLE_API_CONFIG) when there is one,
// otherwise the reference contract behind this deployment's /api proxy. Either way an existing Docker or
// `npm run dev` setup only needs to be tested and saved; the user can still edit every field.
export function defaultApiConfig(): ApiConfig {
  return getServerApiConfig() ?? referenceApiConfig()
}

function referenceApiConfig(): ApiConfig {
  return {
    baseUrl: `${runtimeConfig.apiBaseUrl.replace(/\/+$/, '')}/oseille`,
    auth: { type: 'none', username: '', password: '', keyName: 'X-Api-Key', keyLocation: 'header', key: '' },
    endpoints: Object.fromEntries(ENDPOINTS.map((e) => [e.key, { method: e.method, path: e.path }])),
  }
}

// ---- Validation ----

export interface ConfigErrors {
  baseUrl?: string
  auth?: Partial<Record<'username' | 'password' | 'keyName' | 'key', string>>
  endpoints?: Partial<Record<EndpointKey, string>>
}

export function validateBaseUrl(value: string): string | undefined {
  const url = value.trim()
  if (!url) return "L'URL de base est obligatoire."
  if (url.startsWith('/')) return undefined
  try {
    const { protocol } = new URL(url)
    if (protocol === 'http:' || protocol === 'https:') return undefined
  } catch {
    // falls through
  }
  return 'URL invalide : commencez par https:// (ou / pour une API sur ce domaine).'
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
  const baseUrl = validateBaseUrl(config.baseUrl)
  if (baseUrl) errors.baseUrl = baseUrl

  const auth: ConfigErrors['auth'] = {}
  if (config.auth.type === 'basic') {
    if (!config.auth.username.trim()) auth.username = "L'identifiant est obligatoire."
    if (!config.auth.password) auth.password = 'Le mot de passe est obligatoire.'
  }
  if (config.auth.type === 'apiKey') {
    if (!config.auth.keyName.trim()) auth.keyName = 'Le nom est obligatoire.'
    if (!config.auth.key) auth.key = 'La clé est obligatoire.'
  }
  if (Object.keys(auth).length) errors.auth = auth

  const endpoints: ConfigErrors['endpoints'] = {}
  for (const { key } of ENDPOINTS) {
    const error = validateEndpoint(key, config.endpoints[key])
    if (error) endpoints[key] = error
  }
  if (Object.keys(endpoints).length) errors.endpoints = endpoints
  return errors
}

export function hasErrors(errors: ConfigErrors): boolean {
  return Boolean(errors.baseUrl || errors.auth || errors.endpoints)
}

// The app can start once the connection is valid and every required endpoint is set.
export function isConfigComplete(config: ApiConfig | null): config is ApiConfig {
  return config !== null && !hasErrors(validateConfig(config))
}

// ---- Parsing (storage and imported files) ----

const isString = (value: unknown): value is string => typeof value === 'string'
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

// Reads a config from untrusted JSON (localStorage, imported file). Unknown keys are dropped; missing
// fields take their default. Returns null when it is not a config at all.
export function parseApiConfig(raw: unknown): ApiConfig | null {
  if (!isRecord(raw) || !isString(raw.baseUrl)) return null
  const defaults = referenceApiConfig()
  const auth = isRecord(raw.auth) ? raw.auth : {}
  const type: AuthType = auth.type === 'basic' || auth.type === 'apiKey' ? auth.type : 'none'

  const endpoints: ApiConfig['endpoints'] = {}
  const rawEndpoints = isRecord(raw.endpoints) ? raw.endpoints : {}
  for (const { key } of ENDPOINTS) {
    const entry = rawEndpoints[key]
    if (!isRecord(entry) || !isString(entry.path)) continue
    const method = HTTP_METHODS.find((m) => m === entry.method) ?? getEndpoint(key).method
    endpoints[key] = { method, path: entry.path }
  }

  return {
    baseUrl: raw.baseUrl,
    auth: {
      type,
      username: isString(auth.username) ? auth.username : '',
      password: isString(auth.password) ? auth.password : '',
      keyName: isString(auth.keyName) ? auth.keyName : defaults.auth.keyName,
      keyLocation: auth.keyLocation === 'query' ? 'query' : 'header',
      key: isString(auth.key) ? auth.key : '',
    },
    endpoints,
  }
}

// ---- Server-provided config ----

let serverConfig: ApiConfig | null | undefined

// The config written into /config.js at container start (docker/40-runtime-config.sh), or null.
// config.js is public, so credentials are never taken from it: authentication is forced to "none".
export function getServerApiConfig(): ApiConfig | null {
  if (serverConfig !== undefined) return serverConfig
  serverConfig = null
  if (!runtimeConfig.apiConfig) return serverConfig
  try {
    const bytes = Uint8Array.from(atob(runtimeConfig.apiConfig), (c) => c.charCodeAt(0))
    const parsed = parseApiConfig(JSON.parse(new TextDecoder().decode(bytes)))
    if (!parsed) throw new Error('baseUrl manquant')
    if (parsed.auth.type !== 'none') console.warn('OSEILLE_API_CONFIG : identifiants ignorés (config.js est public).')
    serverConfig = { ...parsed, auth: referenceApiConfig().auth }
  } catch (e) {
    console.warn('OSEILLE_API_CONFIG ignorée : JSON invalide.', e)
  }
  return serverConfig
}

// Same base URL and endpoints as the server's config (authentication aside, since the server has none).
export function matchesServerConfig(config: ApiConfig): boolean {
  const server = getServerApiConfig()
  if (!server) return false
  const shape = (c: ApiConfig) => JSON.stringify([c.baseUrl.trim(), ENDPOINTS.map((e) => c.endpoints[e.key] ?? null)])
  return config.auth.type === 'none' && shape(config) === shape(server)
}

// ---- Storage ----

export function loadApiConfig(): ApiConfig | null {
  try {
    const stored = localStorage.getItem(CONFIG_KEY)
    return stored ? parseApiConfig(JSON.parse(stored)) : null
  } catch {
    return null
  }
}

export function saveApiConfig(config: ApiConfig): void {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(toFile(config)))
}

// Same shape in storage and in exported files, with a version for later migrations.
export function toFile(config: ApiConfig) {
  return { version: CONFIG_VERSION, ...config }
}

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
