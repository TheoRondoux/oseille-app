#!/bin/sh
# Runs at container start (nginx entrypoint hook). Writes the runtime config served to the browser.
# apiBaseUrl is the proxy that nginx forwards to the API (see default.conf.template). The setup page of the app
# prefills the base URL with it; users may also point the app straight at their API instead.
# Never write secrets here: this file is public.
set -eu

cat > /usr/share/nginx/html/config.js <<'EOF'
window.__OSEILLE_CONFIG__ = { apiBaseUrl: "/api" };
EOF
