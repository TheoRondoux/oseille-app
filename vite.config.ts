import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Dev only: serves /config.js like docker/40-runtime-config.sh does in the image, so OSEILLE_API_CONFIG from
// .env prefills the setup page. A config holding credentials is refused: config.js is public.
function runtimeConfig(apiConfig: string | undefined): Plugin {
  const hasCredentials = (json: string) =>
    /"type"\s*:\s*"(basic|apiKey)"|"(password|key)"\s*:\s*"[^"]/.test(json)

  return {
    name: 'oseille-runtime-config',
    configureServer(server) {
      server.middlewares.use('/config.js', (_req, res) => {
        const config: Record<string, string> = { apiBaseUrl: '/api' }
        if (apiConfig && hasCredentials(apiConfig)) {
          server.config.logger.warn('OSEILLE_API_CONFIG ignored: it holds credentials, and config.js is public.')
        } else if (apiConfig) {
          config.apiConfig = btoa(String.fromCharCode(...new TextEncoder().encode(apiConfig)))
        }
        res.setHeader('Content-Type', 'text/javascript')
        res.setHeader('Cache-Control', 'no-cache')
        res.end(`window.__OSEILLE_CONFIG__ = ${JSON.stringify(config)};\n`)
      })
    },
  }
}

// Credentials the /api proxy adds, from .env: Basic auth (OSEILLE_API_AUTH) or an API key (OSEILLE_API_KEY, in
// the header OSEILLE_API_KEY_HEADER), never both. Same rules as docker/15-oseille-proxy.envsh.
function proxyHeaders(env: Record<string, string>): Record<string, string> {
  const auth = env.OSEILLE_API_AUTH || env.OSEILLE_N8N_AUTH // old name still accepted
  const key = env.OSEILLE_API_KEY
  if (auth && key) throw new Error('.env : OSEILLE_API_AUTH (Basic) ou OSEILLE_API_KEY, pas les deux.')
  if (auth) return { Authorization: `Basic ${auth}` }
  if (key) return { [env.OSEILLE_API_KEY_HEADER || 'X-Api-Key']: key }
  return {}
}

// Local dev: /api is proxied to the API by Vite, the same way nginx does it in Docker.
// The credentials are read from .env here, on the server side: Vite never bundles them.
// Without OSEILLE_API_BASE_URL there is no proxy: set the app up with a direct API URL instead.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const target = env.OSEILLE_API_BASE_URL || env.OSEILLE_N8N_URL // old name still accepted

  return {
    plugins: [react(), tailwindcss(), runtimeConfig(env.OSEILLE_API_CONFIG)],
    server: {
      proxy: target
        ? {
            '/api': {
              target,
              changeOrigin: true,
              rewrite: (path) => path.replace(/^\/api/, ''),
              headers: proxyHeaders(env),
            },
          }
        : undefined,
    },
  }
})
