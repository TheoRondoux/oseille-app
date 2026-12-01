#!/bin/sh
# Runs at container start (nginx entrypoint hook). Writes the runtime config served to the browser.
# The browser only ever calls /api on its own domain: nginx forwards it to n8n (see default.conf.template).
# Never write secrets here: this file is public.
set -eu

cat > /usr/share/nginx/html/config.js <<'EOF'
window.__OSEILLE_CONFIG__ = { apiBaseUrl: "/api" };
EOF
