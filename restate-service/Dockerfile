# syntax=docker/dockerfile:1
FROM node:20-bookworm-slim AS base

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .
RUN npm run build

ENV NODE_ENV=production
EXPOSE 9080

# Restate durable execution service endpoint.
CMD ["node", "dist/handler.js"]
