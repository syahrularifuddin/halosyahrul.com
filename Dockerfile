# Build stage: prerender every route (pages, feeds, sitemap, OG images) into build/.
FROM node:22-slim AS build
WORKDIR /app
ENV TZ=UTC
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Runtime: static files behind nginx, no Node. Listens on :80 (Caddy proxies to web:80).
FROM nginx:1-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /srv
RUN nginx -t
EXPOSE 80
