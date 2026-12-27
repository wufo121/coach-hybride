# 1. Construire la version web de l'app
FROM node:22.21.1-bookworm-slim AS construction
WORKDIR /app
ENV CI=1 EXPO_NO_TELEMETRY=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# L'app appelle « /api » sur sa propre adresse : nginx transmet au backend.
ENV EXPO_PUBLIC_ENV=dev EXPO_PUBLIC_API_URL=/api
RUN npx expo export --platform web

# 2. La servir
FROM nginx:1.28.0-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=construction /app/dist /usr/share/nginx/html
