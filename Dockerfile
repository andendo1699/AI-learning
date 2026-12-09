# syntax=docker/dockerfile:1

############################################################
# Build stage: install deps, generate Prisma client, build client
############################################################
FROM node:20-alpine AS build
WORKDIR /app

# Prisma needs OpenSSL available (even at generate time) on Alpine/musl.
RUN apk add --no-cache openssl

# DATABASE_URL must be defined for the Prisma CLI to parse the schema.
# (No DB connection happens at build time; this value is just a placeholder.)
ENV DATABASE_URL="file:/app/data/dev.db"

# Install dependencies first to leverage layer caching.
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest of the source and build artifacts.
COPY . .

# Generate the Prisma client (platform-specific engine) and build the frontend
# into ./dist-client.
RUN npx prisma generate \
    && npm run build:client

############################################################
# Runtime stage: slim image that serves API + built client
############################################################
FROM node:20-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    TZ=Asia/Bangkok \
    PORT=3005 \
    DATABASE_URL="file:/app/data/dev.db"

RUN apk add --no-cache openssl

# Bring over installed deps (incl. tsx, prisma CLI and the generated client,
# all built against this same Alpine/musl platform) and the app itself.
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/package-lock.json ./package-lock.json
COPY --from=build /app/tsconfig.json ./tsconfig.json
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/src ./src
COPY --from=build /app/dist-client ./dist-client
COPY --from=build /app/docker-entrypoint.sh ./docker-entrypoint.sh

# Directory for the SQLite database file. Mount a volume here to persist data
# (learning status/notes) across container recreations.
RUN mkdir -p /app/data \
    && chmod +x docker-entrypoint.sh \
    && chown -R node:node /app

EXPOSE 3005

USER node

# The entrypoint creates/syncs the schema and seeds on first run, then execs CMD.
ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["npx", "tsx", "src/server/index.ts"]
