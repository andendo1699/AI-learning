# 180-Day AI Engineering Curriculum

A complete, non-placeholder 180-day professional AI engineering curriculum, delivered as a full-stack application. Every one of the 180 days is fully authored — learning objectives, detailed theory, TypeScript examples, real official documentation links, progressive exercises, knowledge-assessment questions (with answers stored separately), a daily deliverable, a measurable completion checklist, and an 8-hour study schedule. Weekly checkpoints and monthly milestone assessments are included throughout.

## What's inside

- **6 phases, 180 days**, across three integrated career tracks (AI Application Development, AI Agent Development, Shopify + AI Integration):
  1. **Days 1–30** — Backend, Auth, Security & LLM Fundamentals → *Milestone: Authenticated AI Chat Application*
  2. **Days 31–60** — Function Calling, Tool Execution & the Agent Loop → *Milestone: AI E-commerce Assistant with tool execution*
  3. **Days 61–90** — Embeddings, Vector DBs, RAG & Evaluation → *Milestone: AI Knowledge Assistant with measurable retrieval evaluation*
  4. **Days 91–120** — Agent Architecture, Memory, MCP & Multi-step Workflows → *Milestone: AI Agent Platform with MCP, state & human approval*
  5. **Days 121–150** — Shopify App Development, APIs & AI Integration → *Milestone: Shopify AI Assistant connected to real Shopify APIs*
  6. **Days 151–180** — Production Engineering, Observability, Deployment, Portfolio & Interview Prep → *Milestone: Production-ready Shopify AI Agent portfolio project*
- **26 weekly checkpoints** (each with a ≥15-question quiz, integration assignment, mini-project, evaluation criteria, common mistakes, next-week prep).
- **6 monthly milestone assessments** (technical / architecture / security / testing / demo requirements plus a grading rubric whose weights sum to 100).
- A **validation script** that fails loudly on any missing or incomplete content.

## Architecture

- **Content** is authored as typed data in [`src/curriculum/`](src/curriculum/) (`phase1.ts`…`phase6.ts`, `checkpoints.ts`, `assessments.ts`), validated against the types in [`types.ts`](src/curriculum/types.ts). Real documentation URLs live in a single catalog in [`resources.ts`](src/curriculum/resources.ts) so no documentation link is ever invented.
- **Database**: SQLite via **Prisma** with a fully relational schema ([`prisma/schema.prisma`](prisma/schema.prisma)) — phases, days, and their nested content (objectives, theory, examples, resources, exercises, questions, deliverables, completion criteria, schedule blocks, dependencies) are proper relations, **not** one giant text field. Assessment answers are stored separately from question prompts so learners can attempt before revealing.
- **API**: an **Express/TypeScript** server ([`src/server/index.ts`](src/server/index.ts)) exposing the curriculum and tracking per-day learning status and notes.
- **Frontend**: a **Vite + React** app ([`client/`](client/)) for browsing days, weeks, and assessments, revealing exercise hints and question answers, and tracking progress.

## Prerequisites

- Node.js 18+ (Node 22 recommended)
- npm

## Setup

```bash
npm install
npm run build:db      # prisma generate + db push (creates prisma/dev.db)
npm run seed          # load all 180 days, 26 checkpoints, 6 assessments
```

To rebuild the database from scratch at any time:

```bash
npm run db:reset && npm run seed
```

## Running

```bash
npm run dev           # runs the API (port 4000) and the Vite client (port 5173) together
```

Then open http://localhost:5173. The client proxies `/api` to the server on port 4000.

Run the server or client alone with `npm run server` / `npm run client`.

## Validating the content

```bash
npm run validate
```

This checks every rule — 180 unique days, 30 per phase, 3–6 objectives, ≥1 theory section, ≥1 real HTTP(S) resource, 2–4 exercises, 3–5 questions, a deliverable, a completion checklist, an 8-hour (480-minute) schedule, earlier-only dependencies, 26 weekly checkpoints with ≥15 quiz questions each, 6 monthly assessments with rubric weights summing to 100, and a placeholder scan — and exits non-zero if anything is missing or incomplete.

## Deploying with Docker

The app ships as a single container: the Express server serves both the API and the built React client on one port (default `4000`). The SQLite database is created and seeded automatically on first start and stored on a volume so it survives container recreation.

### With docker compose (recommended)

```bash
docker compose up -d --build
```

Then open `http://<server>:4000`. The compose file maps host `4000` → container `4000` and persists the database in the `curriculum-data` volume. Change the host port in [docker-compose.yml](docker-compose.yml) if `4000` is taken.

Logs / stop:

```bash
docker compose logs -f
docker compose down          # keep the data volume
docker compose down -v       # also delete the data volume (wipes progress)
```

### With plain docker

```bash
docker build -t ai-engineering-curriculum .
docker run -d --name ai-curriculum \
  -p 4000:4000 \
  -v curriculum-data:/app/data \
  ai-engineering-curriculum
```

### How it works

- **Multi-stage build** ([Dockerfile](Dockerfile)): a build stage runs `npm ci`, `prisma generate`, and `npm run build:client`; a slim `node:20-alpine` runtime stage serves the result.
- **Entrypoint** ([docker-entrypoint.sh](docker-entrypoint.sh)): on first run (no DB on the volume) it runs `prisma db push` and seeds all 180 days; on later runs it only syncs the schema and keeps your data.
- **Config**: `DATABASE_URL` points at `file:/app/data/dev.db` (on the volume) and `PORT` defaults to `4000` — override either via environment variables.

## API reference

| Method & path | Description |
| --- | --- |
| `GET /api/overview` | Phases, progress counts, and day summaries with status |
| `GET /api/days/:n` | Full content for day `n` (1–180) with all relations |
| `GET /api/weeks/:w` | Weekly checkpoint `w` (1–26) |
| `GET /api/assessments/:atDay` | Monthly assessment at day 30/60/90/120/150/180 |
| `PATCH /api/days/:n/status` | Update a day's learning status (records revision history) |
| `POST /api/days/:n/notes` | Add a personal note to a day |

## Project scripts

| Script | What it does |
| --- | --- |
| `npm run validate` | Validate all curriculum content (fails loudly) |
| `npm run seed` | Seed the database from the authored curriculum |
| `npm run build:db` | `prisma generate` + `prisma db push` |
| `npm run db:reset` | Force-reset the SQLite schema |
| `npm run dev` | Run API + client together |
| `npm run server` / `npm run client` | Run one side only |
| `npm run build:client` | Production build of the frontend |
