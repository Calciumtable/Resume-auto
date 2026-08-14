# 构建阶段：pnpm + Next.js 生产构建
FROM node:22-alpine AS builder
WORKDIR /app

# pnpm 安装
RUN corepack enable

# 先复制依赖清单（利用层缓存）
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY packages/schema/package.json packages/schema/
COPY packages/ai/package.json packages/ai/
COPY packages/ats/package.json packages/ats/
COPY apps/web/package.json apps/web/

RUN pnpm install --frozen-lockfile

# 复制源码并构建
COPY . .
RUN pnpm --filter @resume/web build

# 运行阶段：仅复制 standalone 产物
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# 非 root 用户运行
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs

COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/public ./apps/web/public

USER nextjs
EXPOSE 3000

CMD ["node", "apps/web/server.js"]
