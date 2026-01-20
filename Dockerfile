# Multi-stage build for Next.js app (Node 20 for Next.js 16)
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
# Skip prepare hooks (lefthook) and install deps only
RUN npm install --legacy-peer-deps --ignore-scripts

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run prisma:generate
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
