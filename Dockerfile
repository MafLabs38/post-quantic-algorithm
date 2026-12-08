# syntax=docker/dockerfile:1
FROM --platform=$BUILDPLATFORM node:26-alpine@sha256:454d0b047f8c94058fee4e5c4c05c6ff84eb61989321c334cbb6f343f295a9eb AS build
ARG SITE_URL=""
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY index.html tsconfig.json vite.config.ts eslint.config.js ./
COPY public ./public
COPY src ./src
RUN SITE_URL="$SITE_URL" npm run build

# Runtime: Alpine and its own nginx package, which Alpine patches faster than the official nginx images are rebuilt.
# nginx runs as its own user (uid 101, gid 102), listens on 8080 and writes only to /tmp. The site files belong to root and are read-only for
# it. Run the container with a read-only root filesystem and a tmpfs on /tmp.
FROM alpine:3.24@sha256:f59abe656b692d901e184be3445e084786602108599d2a51d229c0f5a48c71bf
# hadolint ignore=DL3017,DL3018
RUN apk upgrade --no-cache && apk add --no-cache nginx && rm -f /etc/nginx/http.d/*.conf
COPY nginx-main.conf /etc/nginx/nginx.conf
COPY nginx.conf /etc/nginx/http.d/site.conf
COPY --from=build /build/dist /usr/share/nginx/html
LABEL org.opencontainers.image.source="https://github.com/MafLabs38/post-quantic-algorithm" \
      org.opencontainers.image.description="A playful 2D illustration of lattice-based post-quantum cryptography" \
      org.opencontainers.image.licenses="MIT"
USER 101:102
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD ["wget", "-qO", "/dev/null", "http://127.0.0.1:8080/healthz"]
CMD ["nginx", "-e", "/dev/stderr", "-g", "daemon off;"]
