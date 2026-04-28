# ─── Base ─────────────────────────────────────────────────────
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache wget openssl

# ─── Dependencies ─────────────────────────────────────────────
FROM base AS deps
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# ─── Builder (generate prisma client) ─────────────────────────
FROM base AS builder
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate

# ─── Production ───────────────────────────────────────────────
FROM base AS production
ENV NODE_ENV=production

# Create non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S nodeapp -u 1001

# Copy production node_modules
COPY --from=deps    /app/node_modules      ./node_modules
# Copy prisma generated client
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

# Copy source
COPY . .

# Create writable dirs
RUN mkdir -p uploads logs && chown -R nodeapp:nodejs /app

USER nodeapp

EXPOSE 5000

CMD ["node", "src/server.js"]
