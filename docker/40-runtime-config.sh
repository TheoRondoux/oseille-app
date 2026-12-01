#!/bin/sh
# Runs at container start (nginx entrypoint hook). Writes the runtime config served to the browser.
# Only pass values that are safe to expose publicly (e.g. a base URL), never secrets.
set -eu

API_BASE_URL="${OSEILLE_API_BASE_URL:-}"

cat > /usr/share/nginx/html/config.js <<EOF
window.__OSEILLE_CONFIG__ = { apiBaseUrl: "${API_BASE_URL}" };
EOF
