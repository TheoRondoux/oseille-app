FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

# Use the lockfile when it exists (reproducible), otherwise fall back to a plain install.
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY . .

RUN npm run build


FROM nginx:1.27-alpine AS production

# Template rendered by the nginx image at container start.
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template

# 15: proxy variables for the template (sourced, so it can export them). 40: config.js for the browser.
COPY docker/15-oseille-proxy.envsh /docker-entrypoint.d/15-oseille-proxy.envsh
COPY docker/40-runtime-config.sh /docker-entrypoint.d/40-runtime-config.sh
RUN chmod +x /docker-entrypoint.d/15-oseille-proxy.envsh /docker-entrypoint.d/40-runtime-config.sh

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
