# syntax=docker/dockerfile:1
FROM --platform=$BUILDPLATFORM node:22-alpine@sha256:4e5e4d771c83a7427bf92fa7706b43a3bb0e0374ff2583319a4af2e46e05e694 AS build
ARG SITE_URL=""
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY index.html tsconfig.json vite.config.ts eslint.config.js ./
COPY public ./public
COPY src ./src
RUN SITE_URL="$SITE_URL" npm run build

# Unprivileged nginx: runs as uid 101, listens on 8080, writes only to /tmp. The site files belong to root and are
# read-only for the server. Run the container with a read-only root filesystem and a tmpfs on /tmp.
FROM nginxinc/nginx-unprivileged:1.29-alpine@sha256:0c79d56aee561a1d81c63f00eee5fb5fe29279560cdc55e91425133104c7fbe6
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /build/dist /usr/share/nginx/html
LABEL org.opencontainers.image.source="https://github.com/MafLabs38/post-quantic-algorithm" \
      org.opencontainers.image.description="A playful 2D illustration of lattice-based post-quantum cryptography" \
      org.opencontainers.image.licenses="MIT"
USER 101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD ["wget", "-qO", "/dev/null", "http://127.0.0.1:8080/healthz"]
