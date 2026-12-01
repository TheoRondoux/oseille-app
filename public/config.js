// Default runtime config for local development. The Docker image overwrites this file
// at container start with values from environment variables (see docker/40-runtime-config.sh).
// Do NOT put secrets here: this file is served to every visitor of the app.
window.__OSEILLE_CONFIG__ = {};
