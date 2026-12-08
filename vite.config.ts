import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import pkg from './package.json'
import { createOseilleHandler } from './server/oseille.mjs'

// Local dev runs the same server code as the Docker image (server/oseille.mjs): the API config is read from and
// saved to a JSON file (./data/config.json by default), and /api is proxied with the credentials from .env.
// The credentials are read here, on the server side: Vite never bundles them.
function oseilleServer(env: Record<string, string>): Plugin {
  return {
    name: 'oseille-server',
    configureServer(server) {
      const handler = createOseilleHandler({ configFile: env.OSEILLE_CONFIG_FILE || 'data/config.json', env })
      server.middlewares.use((req, res, next) => void handler(req, res, next))
    },
  }
}

// The version shown at the bottom of the settings page is the one in package.json.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')

  return {
    plugins: [react(), tailwindcss(), oseilleServer(env)],
    define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  }
})
