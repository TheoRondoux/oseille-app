// Server side of Oseille, shared by the production server (server/index.mjs) and the Vite dev server.
// No dependencies: plain Node (22+).
//
//   GET  /oseille-config   the saved endpoints, the API's base URL and the auth mode (never the secret)
//   PUT  /oseille-config   saves the endpoints and/or the display preferences to the JSON file (OSEILLE_CONFIG_FILE, a Docker volume in production)
//   *    /api/<path>       forwarded to <OSEILLE_API_BASE_URL>/<path>, with the credentials from the environment added
//
// The base URL and the credentials only come from the environment: they cannot be changed from the app, so the
// credentials can only ever be sent to the API the server was started with. They are never written to the config
// file, and the credentials never reach the browser (OSEILLE_API_AUTH for Basic auth, or OSEILLE_API_KEY sent in
// OSEILLE_API_KEY_HEADER).
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

const MAX_BODY_BYTES = 1024 * 1024
const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
const CURRENCIES = ['EUR', 'USD']
const DATE_FORMATS = ['text', 'dmy', 'iso']

/** Reads the credentials from the environment. Throws when they are inconsistent. */
export function readAuth(env) {
  const basic = env.OSEILLE_API_AUTH
  const key = env.OSEILLE_API_KEY
  if (basic && key) throw new Error('OSEILLE_API_AUTH (Basic) ou OSEILLE_API_KEY, pas les deux.')
  if (basic) return { type: 'basic', header: 'Authorization', value: `Basic ${basic}` }
  if (key) {
    const header = env.OSEILLE_API_KEY_HEADER || 'X-Api-Key'
    if (!/^[A-Za-z0-9-]+$/.test(header)) throw new Error("OSEILLE_API_KEY_HEADER n'est pas un nom d'en-tête valide.")
    return { type: 'apiKey', header, value: key }
  }
  return { type: 'none', header: null, value: null }
}

/** The API's base URL (OSEILLE_API_BASE_URL), or null when unset. Throws when it is not an http(s) URL. */
export function readBaseUrl(env) {
  const value = env.OSEILLE_API_BASE_URL?.trim()
  if (!value) return null
  if (!isHttpUrl(value)) throw new Error("OSEILLE_API_BASE_URL n'est pas une URL http(s).")
  return value.replace(/\/+$/, '')
}

function isHttpUrl(value) {
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

/** Keeps the valid display preferences (currency, date format) and drops everything else. */
export function sanitizePreferences(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const preferences = {}
  if (CURRENCIES.includes(source.currency)) preferences.currency = source.currency
  if (DATE_FORMATS.includes(source.dateFormat)) preferences.dateFormat = source.dateFormat
  return preferences
}

/**
 * Keeps only what a config may hold: the endpoints and the display preferences. Anything else (a base URL or credentials from an older file)
 * is dropped. Returns null when it is not a config.
 */
export function sanitizeConfig(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const endpoints = {}
  const source = raw.endpoints && typeof raw.endpoints === 'object' ? raw.endpoints : {}
  for (const [key, entry] of Object.entries(source)) {
    if (!/^\w+$/.test(key) || !entry || typeof entry.path !== 'string' || !METHODS.includes(entry.method)) continue
    endpoints[key] = { method: entry.method, path: entry.path }
  }
  return { version: 1, endpoints, preferences: sanitizePreferences(raw.preferences) }
}

function sendJson(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

async function readBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error('Requête trop volumineuse'), { status: 413 })
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

/**
 * Creates the request handler. Call it as (req, res, next): it answers its own routes and calls next() for
 * the others (static files, Vite…).
 */
export function createOseilleHandler({ configFile, env = process.env, log = console }) {
  const auth = readAuth(env)
  // Unset: the server still starts (the demo mode works), and the setup page tells how to set it.
  const baseUrl = readBaseUrl(env)
  if (!baseUrl) log.warn("oseille: OSEILLE_API_BASE_URL n'est pas défini, l'API est injoignable.")

  async function loadConfig() {
    try {
      return sanitizeConfig(JSON.parse(await readFile(configFile, 'utf8')))
    } catch (e) {
      if (e.code !== 'ENOENT') log.warn(`oseille: ${configFile} illisible (${e.message}), configuration ignorée.`)
      return null
    }
  }

  // Written to a temporary file then renamed, so a crash never leaves half a file.
  async function saveConfig(config) {
    await mkdir(dirname(configFile), { recursive: true })
    const temporary = `${configFile}.tmp`
    await writeFile(temporary, `${JSON.stringify(config, null, 2)}\n`, 'utf8')
    await rename(temporary, configFile)
  }

  async function handleConfig(req, res) {
    if (req.method === 'GET') {
      return sendJson(res, 200, {
        config: await loadConfig(),
        auth: { type: auth.type, header: auth.header },
        baseUrl,
      })
    }
    if (req.method === 'PUT') {
      let body
      try {
        body = JSON.parse((await readBody(req)).toString('utf8'))
      } catch (e) {
        return sendJson(res, e.status ?? 400, { message: e.status ? e.message : 'JSON invalide' })
      }
      const incoming = sanitizeConfig(body)
      if (!incoming) return sendJson(res, 400, { message: 'Configuration invalide.' })
      // A body without endpoints (or without preferences) leaves the saved ones untouched.
      const existing = await loadConfig()
      const config = {
        version: 1,
        endpoints: 'endpoints' in body ? incoming.endpoints : (existing?.endpoints ?? {}),
        preferences: { ...existing?.preferences, ...incoming.preferences },
      }
      try {
        await saveConfig(config)
      } catch (e) {
        log.error(`oseille: impossible d'écrire ${configFile}: ${e.message}`)
        return sendJson(res, 500, { message: `Impossible d'enregistrer la configuration sur le serveur (${e.code ?? e.message}).` })
      }
      return sendJson(res, 200, { config })
    }
    res.setHeader('Allow', 'GET, PUT')
    return sendJson(res, 405, { message: 'Méthode non autorisée' })
  }

  async function handleProxy(req, res) {
    if (!baseUrl) {
      return sendJson(res, 503, { message: "OSEILLE_API_BASE_URL n'est pas défini dans le .env du serveur Oseille." })
    }
    const target = `${baseUrl}${req.url.slice('/api'.length)}`
    const headers = { Accept: req.headers.accept ?? 'application/json' }
    if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type']
    if (auth.header) headers[auth.header] = auth.value

    try {
      const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : await readBody(req)
      const response = await fetch(target, { method: req.method, headers, body, redirect: 'manual' })
      res.statusCode = response.status
      const type = response.headers.get('content-type')
      if (type) res.setHeader('Content-Type', type)
      res.setHeader('Cache-Control', 'no-store')
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch (e) {
      if (e.status) return sendJson(res, e.status, { message: e.message })
      const host = (() => {
        try {
          return new URL(target).host
        } catch {
          return target
        }
      })()
      return sendJson(res, 502, { message: `API injoignable (${host}) : ${e.cause?.code ?? e.message}` })
    }
  }

  return async function oseilleHandler(req, res, next) {
    const path = (req.url ?? '').split('?')[0]
    try {
      if (path === '/oseille-config') return await handleConfig(req, res)
      if (path === '/api' || path.startsWith('/api/')) return await handleProxy(req, res)
    } catch (e) {
      log.error('oseille:', e)
      return sendJson(res, 500, { message: 'Erreur interne du serveur Oseille' })
    }
    return next()
  }
}
