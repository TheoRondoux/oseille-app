// Server side of Oseille, shared by the production server (server/index.mjs) and the Vite dev server.
// No dependencies: plain Node (22+).
//
//   GET  /oseille-config   the saved API config (base URL + endpoints), the auth mode, a suggested base URL
//   PUT  /oseille-config   saves the config to the JSON file (OSEILLE_CONFIG_FILE, a Docker volume in production)
//   *    /api/<path>       forwarded to <baseUrl>/<path>, with the credentials from the environment added
//
// The credentials never reach the browser and are never written to the config file: they only come from the
// environment (OSEILLE_API_AUTH for Basic auth, or OSEILLE_API_KEY sent in OSEILLE_API_KEY_HEADER).
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

const MAX_BODY_BYTES = 1024 * 1024
const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
// Draft base URL, sent by the setup page to test endpoints before saving. Honoured on GET only.
const TARGET_HEADER = 'x-oseille-target'

/** Reads the credentials from the environment. Throws when they are inconsistent. */
export function readAuth(env) {
  const basic = env.OSEILLE_API_AUTH || env.OSEILLE_N8N_AUTH // old name still accepted
  const key = env.OSEILLE_API_KEY
  if (basic && key) throw new Error('OSEILLE_API_AUTH (Basic) ou OSEILLE_API_KEY, pas les deux.')
  // The base URL can be changed from the app: without a fixed origin, anyone reaching Oseille could point it at
  // their own server and receive the credentials.
  if ((basic || key) && !readBaseUrl(env)) {
    throw new Error("OSEILLE_API_BASE_URL est obligatoire avec des identifiants : ils ne sont envoyés qu'à son origine.")
  }
  if (basic) return { type: 'basic', header: 'Authorization', value: `Basic ${basic}` }
  if (key) {
    const header = env.OSEILLE_API_KEY_HEADER || 'X-Api-Key'
    if (!/^[A-Za-z0-9-]+$/.test(header)) throw new Error("OSEILLE_API_KEY_HEADER n'est pas un nom d'en-tête valide.")
    return { type: 'apiKey', header, value: key }
  }
  return { type: 'none', header: null, value: null }
}

// The API's base URL from the environment. The old OSEILLE_N8N_URL pointed above the /oseille webhooks.
function readBaseUrl(env) {
  if (env.OSEILLE_API_BASE_URL) return env.OSEILLE_API_BASE_URL.trim()
  if (env.OSEILLE_N8N_URL) return `${env.OSEILLE_N8N_URL.trim().replace(/\/+$/, '')}/oseille`
  return null
}

function isHttpUrl(value) {
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

/** Keeps only what a config may hold: never any credentials. Returns null when it is not a config. */
export function sanitizeConfig(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.baseUrl !== 'string' || !isHttpUrl(raw.baseUrl.trim())) return null
  const endpoints = {}
  const source = raw.endpoints && typeof raw.endpoints === 'object' ? raw.endpoints : {}
  for (const [key, entry] of Object.entries(source)) {
    if (!/^\w+$/.test(key) || !entry || typeof entry.path !== 'string' || !METHODS.includes(entry.method)) continue
    endpoints[key] = { method: entry.method, path: entry.path }
  }
  return { version: 1, baseUrl: raw.baseUrl.trim(), endpoints }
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
  // Prefill of the base URL on first run, and the only origin the API may live on (when set).
  const suggestedBaseUrl = readBaseUrl(env)
  if (suggestedBaseUrl && !isHttpUrl(suggestedBaseUrl)) throw new Error("OSEILLE_API_BASE_URL n'est pas une URL http(s).")
  const allowedOrigin = suggestedBaseUrl ? new URL(suggestedBaseUrl).origin : null
  const originError = (url) =>
    allowedOrigin && new URL(url).origin !== allowedOrigin
      ? `L'URL de base doit être sur ${allowedOrigin} (OSEILLE_API_BASE_URL du serveur).`
      : null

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
        suggestedBaseUrl,
        allowedOrigin,
      })
    }
    if (req.method === 'PUT') {
      let config
      try {
        config = sanitizeConfig(JSON.parse((await readBody(req)).toString('utf8')))
      } catch (e) {
        return sendJson(res, e.status ?? 400, { message: e.status ? e.message : 'JSON invalide' })
      }
      if (!config) return sendJson(res, 400, { message: 'Configuration invalide : URL de base http(s) requise.' })
      const forbidden = originError(config.baseUrl)
      if (forbidden) return sendJson(res, 400, { message: forbidden })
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
    const draft = req.headers[TARGET_HEADER]
    let base
    if (typeof draft === 'string' && draft) {
      if (req.method !== 'GET') return sendJson(res, 400, { message: 'Seules les requêtes de lecture peuvent être testées.' })
      if (!isHttpUrl(draft)) return sendJson(res, 400, { message: 'URL de base invalide.' })
      base = draft
    } else {
      base = (await loadConfig())?.baseUrl
      if (!base) return sendJson(res, 503, { message: "L'API n'est pas encore configurée." })
    }
    // Also checked for the saved file: it may have been edited by hand, or the variable changed since.
    const forbidden = originError(base)
    if (forbidden) return sendJson(res, 400, { message: forbidden })

    const target = `${base.replace(/\/+$/, '')}${req.url.slice('/api'.length)}`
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
