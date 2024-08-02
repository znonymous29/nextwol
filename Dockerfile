# Install dependencies only when needed
FROM docker.io/node:20-alpine AS deps

WORKDIR /app

COPY --link package.json pnpm-lock.yaml* ./

SHELL ["/bin/ash", "-xeo", "pipefail", "-c"]

RUN apk add --no-cache libc6-compat \
  && apk add --no-cache --virtual .gyp python3 make g++ \
  && npm install -g pnpm

RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store pnpm fetch | grep -v "cross-device link not permitted\|Falling back to copying packages from store"

RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store pnpm install -r --offline

FROM docker.io/node:20-alpine AS builder
WORKDIR /app

ARG BUILDTIME
ARG VERSION
ARG REVISION

COPY --link --from=deps /app/node_modules ./node_modules/
COPY . .

SHELL ["/bin/ash", "-xeo", "pipefail", "-c"]
RUN npm run telemetry \
  && mkdir config \
  && NEXT_PUBLIC_BUILDTIME=$BUILDTIME NEXT_PUBLIC_VERSION=$VERSION NEXT_PUBLIC_REVISION=$REVISION npm run build

FROM docker.io/node:20-alpine AS runner
LABEL org.opencontainers.image.title "NextWOL"
LABEL org.opencontainers.image.description "A simple Wake-on-LAN utility build with Next.js"

ENV NODE_ENV production
WORKDIR /app

COPY --link --chown=1000:1000 package.json next.config.js ./
COPY --link --chown=1000:1000 /public ./public/
COPY --link --chmod=755 docker-entrypoint.sh /usr/local/bin/

RUN apk add --no-cache su-exec

ENV PORT 3000
EXPOSE $PORT

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "server.js"]