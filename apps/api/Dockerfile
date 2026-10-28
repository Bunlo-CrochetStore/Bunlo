# Multi-stage production build for BUNLO Railway Backend
FROM node:20.15.0-alpine AS builder

WORKDIR /app

# Copy root configurations and workspace packages
COPY package.json tsconfig.json ./
COPY packages/shared/package.json ./packages/shared/
COPY apps/api/package.json ./apps/api/

# Install dependencies
RUN npm ci

# Copy sources
COPY packages/shared/ ./packages/shared/
COPY apps/api/ ./apps/api/

# Build packages and API
RUN npm run build --workspace=@bunlo/shared
RUN npm run build --workspace=@bunlo/api

# Production Runner
FROM node:20.15.0-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

# Copy built artifacts and production dependencies
COPY package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder /app/packages/shared/package.json ./packages/shared/package.json
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json

EXPOSE 4000

CMD ["node", "apps/api/dist/index.js"]
