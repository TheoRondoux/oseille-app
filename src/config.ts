// Runtime configuration.
// In production (Docker), /config.js is written at container start. The API is always reached through /api
// on the app's own domain, and nginx (or the Vite dev proxy) forwards it to n8n with the credentials.
// Anything here ends up in the browser: never store secrets (tokens, passwords) in the front.

interface RuntimeConfig {
  apiBaseUrl?: string
}

declare global {
  interface Window {
    __OSEILLE_CONFIG__?: RuntimeConfig
  }
}

export const config = {
  apiBaseUrl: window.__OSEILLE_CONFIG__?.apiBaseUrl || '/api',
}
