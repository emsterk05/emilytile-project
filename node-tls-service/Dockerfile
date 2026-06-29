# syntax=docker/dockerfile:1
FROM node:26.3.0-bookworm-slim AS base

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .
RUN npm run build

ENV NODE_ENV=production
EXPOSE 8080

# Service opens outbound TLS connections to upstream payment partners,
# so it must validate peer certificates correctly.
CMD ["node", "dist/server.js"]
