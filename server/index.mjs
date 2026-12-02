// Production server of the Docker image: serves the built app (dist/) and the Oseille routes (oseille.mjs).
//   PORT                 listening port (default 80)
//   OSEILLE_CONFIG_FILE  API config, on a volume (default /data/config.json)
//   OSEILLE_DIST         built app (default ../dist next to this file)
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { dirname, extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createOseilleHandler } from './oseille.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const port = Number(process.env.PORT || 80)
const dist = resolve(process.env.OSEILLE_DIST || join(here, '..', 'dist'))
const configFile = resolve(process.env.OSEILLE_CONFIG_FILE || '/data/config.json')

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}

async function findFile(urlPath) {
  let path
  try {
    path = normalize(join(dist, decodeURIComponent(urlPath)))
  } catch {
    return null
  }
  if (path !== dist && !path.startsWith(dist + sep)) return null // outside dist/
  const info = await stat(path).catch(() => null)
  if (info?.isFile()) return path
  return null
}

// Single-page app: unknown paths get index.html so client routes work on refresh.
async function serveStatic(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405
    return res.end()
  }
  const urlPath = (req.url ?? '/').split('?')[0]
  const file = (await findFile(urlPath)) ?? join(dist, 'index.html')
  res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream')
  // Vite assets have content hashes in their names: cache them forever. Everything else is revalidated.
  res.setHeader('Cache-Control', urlPath.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache')
  if (req.method === 'HEAD') return res.end()
  createReadStream(file).on('error', () => res.destroy()).pipe(res)
}

let handle
try {
  handle = createOseilleHandler({ configFile })
} catch (e) {
  console.error(`oseille: ${e.message}`)
  process.exit(1)
}

createServer((req, res) => {
  void handle(req, res, () => void serveStatic(req, res))
}).listen(port, () => {
  console.log(`oseille: http://0.0.0.0:${port} · config ${configFile}`)
})

// docker stop sends SIGTERM: exit at once instead of waiting for the kill timeout.
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => process.exit(0))
