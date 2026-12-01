import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Local dev: /api is proxied to n8n by Vite, the same way nginx does it in Docker.
// The credentials are read from .env here, on the server side: Vite never bundles them.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api': {
          target: env.OSEILLE_N8N_URL,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
          headers: { Authorization: `Basic ${env.OSEILLE_N8N_AUTH}` },
        },
      },
    },
  }
})
