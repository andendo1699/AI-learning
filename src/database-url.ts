import path from "node:path";

// Resolve the SQLite connection string.
// - In production/Docker we set DATABASE_URL explicitly (e.g. an absolute path on
//   a mounted volume), so it is used as-is.
// - Locally, where DATABASE_URL is usually unset for the tsx runtime (server/seed),
//   we fall back to the same file Prisma's CLI uses: prisma/dev.db, as an absolute
//   path so it resolves the same regardless of the process' working directory.
export function databaseUrl(): string {
  return process.env.DATABASE_URL ?? `file:${path.resolve(process.cwd(), "prisma", "dev.db")}`;
}
