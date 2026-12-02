FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

# Use the lockfile when it exists (reproducible), otherwise fall back to a plain install.
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY . .

RUN npm run build


# Runtime: a small Node server (no dependencies) serves the app, stores the API config in /data and proxies
# /api to the API with the credentials from the environment (see server/).
FROM node:22-alpine AS production

ENV NODE_ENV=production \
    PORT=80 \
    OSEILLE_CONFIG_FILE=/data/config.json

WORKDIR /app

COPY server ./server
COPY --from=build /app/dist ./dist

# The API config (base URL and endpoints, never credentials) lives on this volume.
RUN mkdir -p /data && chown node:node /data
VOLUME /data

USER node

EXPOSE 80

CMD ["node", "server/index.mjs"]
