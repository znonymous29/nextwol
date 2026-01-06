# Install dependencies only when needed
FROM node:20-alpine AS base

FROM base AS deps

WORKDIR /app

COPY package.json pnpm-lock.yaml* ./
SHELL ["/bin/ash", "-xeo", "pipefail", "-c"]

# # use aliyun mirror
# RUN sed -i 's/dl-cdn.alpinelinux.org/mirrors.aliyun.com/g' /etc/apk/repositories
# # use npmmirror
# ARG registry=https://registry.npmmirror.com/
# RUN npm config set registry $registry

RUN apk add --no-cache libc6-compat \
  && apk add --no-cache --virtual .gyp python3 make g++ \
  && npm install -g pnpm

RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store pnpm fetch | grep -v "cross-device link not permitted\|Falling back to copying packages from store"

# 复制 scripts 目录以便 prepare 脚本可以运行（它会检测 DOCKER_BUILD 环境变量并跳过）
COPY scripts/ ./scripts/

# 在 Docker 构建环境中跳过 prepare 脚本（Git hooks 设置）
ENV DOCKER_BUILD=1
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store pnpm install -r --offline && ls -l node_modules/next/dist/bin/

FROM base AS builder
WORKDIR /app

ARG BUILDTIME
ARG VERSION
ARG REVISION

COPY --link --from=deps /app/node_modules ./node_modules/
COPY . .

SHELL ["/bin/ash", "-xeo", "pipefail", "-c"]

# 将构建参数转换为环境变量，供 update-version.js 使用
# 注意：VERSION 可能包含分支名（如 "main"），脚本会优先使用 package.json 中的版本号进行验证
ENV NEXT_PUBLIC_BUILDTIME=$BUILDTIME
ENV NEXT_PUBLIC_REVISION=$REVISION
ENV NEXT_PUBLIC_VERSION=$VERSION

RUN  npm run telemetry\ 
  && mkdir -p config\
  && npm run build

FROM base AS runner
WORKDIR /app

LABEL org.opencontainers.image.title="NextWOL"
LABEL org.opencontainers.image.description="A simple Wake-on-LAN utility build with Next.js"

ENV NODE_ENV=production

RUN apk add --no-cache net-tools su-exec fping

COPY --link --chown=1000:1000 package.json next.config.mjs ./

RUN mkdir .next

COPY --link --from=builder --chown=1000:1000 /app/.next/standalone ./
COPY --link --from=builder --chown=1000:1000 /app/.next/static ./.next/static
COPY --link --chmod=755 docker-entrypoint.sh /usr/local/bin/

ENV PORT=3000
EXPOSE $PORT

ENTRYPOINT ["docker-entrypoint.sh"]
CMD HOSTNAME="0.0.0.0" node server.js