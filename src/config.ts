// Runtime configuration.
// In production (Docker), values come from /config.js, written at container start from env vars.
// In local dev, VITE_API_BASE_URL from a local .env file is used as a fallback.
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
  apiBaseUrl: window.__OSEILLE_CONFIG__?.apiBaseUrl || import.meta.env.VITE_API_BASE_URL || '',
}
