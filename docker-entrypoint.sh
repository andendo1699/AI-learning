#!/bin/sh
set -e

# Resolve the SQLite file path from DATABASE_URL (strip the "file:" prefix).
DB_FILE="${DATABASE_URL#file:}"
DB_DIR="$(dirname "$DB_FILE")"
mkdir -p "$DB_DIR"

if [ ! -f "$DB_FILE" ]; then
  echo "[entrypoint] No database at $DB_FILE — creating schema and seeding the curriculum..."
  npx prisma db push --skip-generate
  npx tsx prisma/seed.ts
else
  echo "[entrypoint] Database found at $DB_FILE — syncing schema (additive)..."
  npx prisma db push --skip-generate
fi

echo "[entrypoint] Starting: $*"
exec "$@"
