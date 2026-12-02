#!/bin/sh
# Runs at container start (nginx entrypoint hook). Writes the runtime config served to the browser.
# - apiBaseUrl is the proxy that nginx forwards to the API (see default.conf.template).
# - apiConfig (optional) is the API config the setup page of the app is prefilled with, taken from
#   OSEILLE_API_CONFIG: JSON in the format of Settings › API › Exporter. It is base64-encoded here so any JSON
#   (quotes, newlines, emoji) fits in the JS file; the app decodes and validates it.
# This file is public: OSEILLE_API_CONFIG must not hold credentials, so a config with Basic or API key auth is
# refused. Keep them on the server with the /api proxy (OSEILLE_API_AUTH or OSEILLE_API_KEY) instead.
set -eu

OUT=/usr/share/nginx/html/config.js
API_CONFIG=""

if [ -n "${OSEILLE_API_CONFIG:-}" ]; then
  if printf '%s' "$OSEILLE_API_CONFIG" | grep -Eq '"type"[[:space:]]*:[[:space:]]*"(basic|apiKey)"|"(password|key)"[[:space:]]*:[[:space:]]*"[^"]'; then
    echo "40-runtime-config: OSEILLE_API_CONFIG ignored: it holds credentials, and config.js is public." >&2
    echo "40-runtime-config: use \"auth\": {\"type\": \"none\"} with the /api proxy (OSEILLE_API_AUTH or OSEILLE_API_KEY)." >&2
  else
    API_CONFIG=$(printf '%s' "$OSEILLE_API_CONFIG" | base64 | tr -d '\n')
  fi
fi

if [ -n "$API_CONFIG" ]; then
  printf 'window.__OSEILLE_CONFIG__ = { apiBaseUrl: "/api", apiConfig: "%s" };\n' "$API_CONFIG" > "$OUT"
else
  printf 'window.__OSEILLE_CONFIG__ = { apiBaseUrl: "/api" };\n' > "$OUT"
fi
