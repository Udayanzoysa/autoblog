# AutoBlog API (NestJS + Prisma)
# Build context: repository root  ->  docker build -f apps/api/Dockerfile .

FROM node:22-bookworm-slim AS base
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app

# ---- Dependencies (cached unless lockfile / manifests change) ----
FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace=@autoblog/api --include-workspace-root --no-audit --no-fund

# ---- Build ----
FROM deps AS build
COPY apps/api apps/api
WORKDIR /app/apps/api
# prisma.config.ts requires DATABASE_URL to be defined; generate never connects.
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" npx prisma generate \
  && npm run build

# ---- Runtime ----
# Keeps the full node_modules (incl. prisma CLI + tsx) so the container can run
# `prisma migrate deploy` on start and `prisma db seed` on demand.
FROM base AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/apps/api ./apps/api
WORKDIR /app/apps/api
RUN mkdir -p /data/storage /data/backups && chown -R node:node /data
USER node
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3001)+'/api/v1/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
# tsc emits to dist/src/ because prisma.config.ts sits in the compile scope.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/src/main.js"]
