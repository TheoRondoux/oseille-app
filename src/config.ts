// Runtime configuration of the deployment.
// In production (Docker), /config.js is written at container start. apiBaseUrl is where this deployment's
// proxy to the API lives (nginx, or the Vite dev proxy): the setup page prefills the base URL with it.
// The API connection itself is entered on the setup page and saved in the browser (src/api/apiConfig.ts).
// Anything here ends up in the browser: never store secrets (tokens, passwords) in this file.

interface RuntimeConfig {
  apiBaseUrl?: string
  apiConfig?: string // base64 of the JSON in OSEILLE_API_CONFIG: the setup page's prefill (see apiConfig.ts)
}

declare global {
  interface Window {
    __OSEILLE_CONFIG__?: RuntimeConfig
  }
}

export const config = {
  apiBaseUrl: window.__OSEILLE_CONFIG__?.apiBaseUrl || '/api',
  apiConfig: window.__OSEILLE_CONFIG__?.apiConfig || null,
}
