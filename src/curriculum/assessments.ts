import type { MonthlyAssessmentSpec } from "./types.js";

// 6 monthly assessments at the phase boundaries. Each milestone's grading rubric
// weights sum to 100. These define how each month's capstone project is graded.
export const monthlyAssessments: MonthlyAssessmentSpec[] = [
  {
    atDay: 30,
    title: "Month 1 Assessment — Authenticated AI Chat Application",
    overview:
      "Assesses the Phase 1 foundation: a secure, authenticated backend that integrates an LLM into a persisted, streaming chat application. You are graded on backend correctness, authentication/authorization, security hardening, LLM integration quality, testing, and a working demo.",
    technicalRequirements: [
      "A TypeScript/Express + Prisma backend with a relational data model (no single text blob).",
      "Register/login with bcrypt-hashed passwords and verified JWT authentication.",
      "Role-based authorization enforced server-side on protected routes.",
      "LLM-backed chat endpoint with streaming, structured outputs where relevant, and system-prompt + multi-turn state.",
      "Conversations persisted and retrievable per authenticated user.",
      "LLM errors/rate limits handled with retries/backoff; token/cost accounted.",
    ],
    architectureRequirements: [
      "Clear separation of HTTP handlers, business logic, and the LLM client behind an interface.",
      "Config/secrets sourced from the environment; structured logging with correlation ids.",
      "A documented request flow from auth through LLM call to persisted conversation.",
    ],
    securityRequirements: [
      "Passwords salted-hashed; JWT signatures verified; auth enforced on every protected route.",
      "Input validated (Zod) at the boundary; rate limiting on sensitive/LLM endpoints.",
      "No secrets or PII in logs; relevant OWASP Top 10 mitigations applied.",
    ],
    testingRequirements: [
      "Vitest unit and integration tests covering auth, validation, and the chat flow.",
      "Tests for error paths (invalid input, unauthorized access, LLM failure handling).",
    ],
    demoRequirements: [
      "Live demo: register/login, an authenticated streaming chat, and persisted history across sessions.",
      "Show an unauthorized request being rejected and an LLM error handled gracefully.",
    ],
    gradingRubric: [
      { criterion: "Backend correctness & data model", weight: 20, description: "Correct REST/HTTP semantics, relational Prisma model, clean handler/logic separation." },
      { criterion: "Authentication & authorization", weight: 25, description: "Hashed passwords, verified JWTs, server-side RBAC with no bypass." },
      { criterion: "Security hardening", weight: 15, description: "Validation, rate limiting, secrets/PII handling, OWASP mitigations." },
      { criterion: "LLM integration quality", weight: 20, description: "Streaming, structured outputs, multi-turn state, error/cost handling, persistence." },
      { criterion: "Testing", weight: 10, description: "Meaningful unit/integration tests incl. error paths." },
      { criterion: "Demo & documentation", weight: 10, description: "Working live demo and clear setup/architecture notes." },
    ],
  },
  {
    atDay: 60,
    title: "Month 2 Assessment — AI E-commerce Assistant with Tool Execution",
    overview:
      "Assesses the Phase 2 tool-using agent: an assistant that reasons in an agent loop, executes tools under guardrails with human approval for risky actions, and handles failures. Graded on tool design, agent-loop correctness/safety, guardrails/approval, reliability, evaluation, and demo.",
    technicalRequirements: [
      "Schema-defined tools (Zod/JSON Schema) with validated arguments and a registry/dispatcher.",
      "A ReAct-style agent loop with stopping conditions, max-steps, and budget limits.",
      "E-commerce tools (product search, cart, orders) backed by a service layer.",
      "Human-in-the-loop approval for risky/irreversible actions, resumed after approval.",
      "Deterministic agent tests and a tool-selection/quality evaluation.",
    ],
    architectureRequirements: [
      "Stable tool interfaces decoupled from the backend implementation.",
      "Centralised dispatch with validation, authorization, and tracing of each step.",
      "Cost/latency/context control in the loop; failure-recovery paths.",
    ],
    securityRequirements: [
      "Tool arguments treated as untrusted and validated; tool output treated as data (not instructions).",
      "Authorization enforced server-side before executing tools; approval gates server-enforced.",
      "Business values (prices/limits) sourced authoritatively from the backend, never the model.",
    ],
    testingRequirements: [
      "Deterministic tests (scripted model + mocked tools) covering tool selection and the loop.",
      "Tests for guardrail rejections, approval gating, and failure recovery.",
    ],
    demoRequirements: [
      "Live demo: a multi-step task executing tools end to end with a trace.",
      "Show a guardrail rejecting an invalid action and an approval gate on a risky one.",
    ],
    gradingRubric: [
      { criterion: "Tool design & registry", weight: 20, description: "Well-scoped, well-described, validated tools with a clean dispatcher." },
      { criterion: "Agent loop correctness & safety", weight: 25, description: "Correct reason-act-observe loop with step/budget limits and termination." },
      { criterion: "Guardrails & human approval", weight: 20, description: "Server-enforced guardrails and approval for risky actions, resumed correctly." },
      { criterion: "Reliability & failure handling", weight: 15, description: "Graceful handling of tool/loop failures without inconsistent state." },
      { criterion: "Evaluation & observability", weight: 10, description: "Tool-selection/quality eval and per-step traces." },
      { criterion: "Demo & documentation", weight: 10, description: "Convincing live demo of the hard paths and clear docs." },
    ],
  },
  {
    atDay: 90,
    title: "Month 3 Assessment — AI Knowledge Assistant with RAG & Measurable Retrieval Evaluation",
    overview:
      "Assesses the Phase 3 RAG system: an assistant that answers grounded, cited questions over a document corpus, with multi-tenant isolation and measurable retrieval quality. Graded on the ingestion/retrieval pipeline, RAG quality/grounding, evaluation rigor, isolation, cost control, and demo.",
    technicalRequirements: [
      "An ingestion pipeline (load → chunk → embed → store) into a vector DB with metadata.",
      "Retrieval with top-k, metadata filtering, and improvements (hybrid search and/or reranking, query transformation).",
      "A RAG pipeline producing grounded, cited answers that refuse when evidence is absent.",
      "Retrieval metrics (e.g. recall@k/precision/MRR) and generation metrics (faithfulness/quality) on an eval set.",
      "Caching and freshness/update handling for the index.",
    ],
    architectureRequirements: [
      "RAG usable as an agent tool; sensible chunking (parent-child/semantic where useful).",
      "Per-tenant/document access control enforced on every retrieval.",
      "Separable retrieval vs generation so each can be measured and improved independently.",
    ],
    securityRequirements: [
      "Multi-tenant isolation: a query can never retrieve another tenant's documents.",
      "Document access control respected; no leakage of restricted content.",
      "Grounded answers only; honest refusal rather than fabrication.",
    ],
    testingRequirements: [
      "An evaluation harness computing retrieval and generation metrics repeatably.",
      "Tests for tenant isolation, empty/irrelevant retrieval, and citation correctness.",
    ],
    demoRequirements: [
      "Live demo: grounded, cited answers plus eval metrics on a representative set.",
      "Show a refusal when no evidence exists and isolation blocking cross-tenant access.",
    ],
    gradingRubric: [
      { criterion: "Ingestion & retrieval pipeline", weight: 20, description: "Sound chunking, embedding, storage, and filtered retrieval (with hybrid/rerank/query transform)." },
      { criterion: "RAG quality & grounding", weight: 25, description: "Accurate, grounded, cited answers; honest refusal when unsupported." },
      { criterion: "Measurable evaluation", weight: 20, description: "Repeatable retrieval and generation metrics driving improvement." },
      { criterion: "Multi-tenant isolation & access control", weight: 15, description: "No cross-tenant retrieval; document access control enforced." },
      { criterion: "Cost, freshness & robustness", weight: 10, description: "Caching, change-driven freshness, and edge-case handling." },
      { criterion: "Demo & documentation", weight: 10, description: "Live demo with metrics and clear documentation." },
    ],
  },
  {
    atDay: 120,
    title: "Month 4 Assessment — AI Agent Platform with MCP, State Management & Human Approval",
    overview:
      "Assesses the Phase 4 agent platform: a durable, observable platform integrating MCP, persistent state and memory, multi-step workflows with recovery, human approval, and isolation. Graded on architecture, MCP integration, durability/recovery, approval/isolation, observability/evaluation, and demo.",
    technicalRequirements: [
      "An MCP server exposing tools/resources and a client consuming it with authorization.",
      "Persistent agent state and long-term memory retrieved by relevance.",
      "Durable multi-step workflows with checkpointing, resumability, and saga-style compensation.",
      "Human approval for high-impact actions, server-enforced and audited.",
      "Observability (per-step traces) and evaluation for complex/multi-agent behaviour.",
    ],
    architectureRequirements: [
      "A coherent platform integrating loop, tools/MCP, memory, state, orchestration, and approval.",
      "Per-user/tenant isolation of state, memory, and data access.",
      "Idempotent steps/compensations so recovery never corrupts or duplicates state.",
    ],
    securityRequirements: [
      "MCP access authorized; tools validated and authorized server-side.",
      "Isolation prevents cross-user state/memory/data leakage.",
      "Approval gates cannot be bypassed; high-impact actions are audited.",
    ],
    testingRequirements: [
      "Tests for durability/resumability, compensation on failure, and approval gating.",
      "Isolation tests and step-level agent evaluation.",
    ],
    demoRequirements: [
      "Live demo: a durable multi-step workflow that survives a simulated failure and resumes.",
      "Show an approval gate on a high-impact action and isolation between users.",
    ],
    gradingRubric: [
      { criterion: "Platform architecture & integration", weight: 20, description: "Coherent integration of loop, MCP, memory, state, and orchestration." },
      { criterion: "MCP integration", weight: 15, description: "Correct, authorized MCP server/client exposing and consuming tools/resources." },
      { criterion: "State, memory & durability", weight: 20, description: "Persistent state/memory, checkpointing, resumability, and compensation." },
      { criterion: "Human approval & isolation", weight: 20, description: "Server-enforced audited approval and robust per-user isolation." },
      { criterion: "Observability & evaluation", weight: 15, description: "Per-step traces and step-level evaluation of complex behaviour." },
      { criterion: "Demo & documentation", weight: 10, description: "Live demo of durability/approval/isolation and clear docs." },
    ],
  },
  {
    atDay: 150,
    title: "Month 5 Assessment — Shopify AI Assistant Connected to Real Shopify APIs",
    overview:
      "Assesses the Phase 5 integration: a real Shopify app whose AI assistant operates on live store data via the Admin APIs — grounded, guardrailed, approved, and shop-isolated. Graded on real integration, AI quality over real data, safety/guardrails/approval, webhooks/isolation, testing, and a live demo.",
    technicalRequirements: [
      "A Shopify app that installs via OAuth (per-shop token) with verified session tokens.",
      "Admin GraphQL usage for products/variants/inventory and orders/customers, with pagination and userErrors handling.",
      "A resilient, shop-scoped Shopify client; commerce tools backed by real APIs behind stable interfaces.",
      "AI product discovery, order assistance, and RAG grounding over real product data/metafields.",
      "Guardrailed actions (e.g. draft orders) and HMAC-verified, idempotent webhooks (incl. app/uninstalled + compliance).",
    ],
    architectureRequirements: [
      "Backend/embedded-UI separation; shop-scoped access everywhere (no cross-shop).",
      "Rate-limit-aware access (calculated cost, backoff, bulk operations) and fresh per-shop knowledge.",
      "Guardrails against live data plus merchant approval surfaced in the embedded admin.",
    ],
    securityRequirements: [
      "Per-shop tokens and strict shop isolation; session tokens verified; tokens/secrets never exposed or logged.",
      "Guardrails source prices/limits authoritatively; Shopify userErrors honoured; high-impact actions approved + audited.",
      "Customer PII minimised and protected; webhooks HMAC-verified before processing.",
    ],
    testingRequirements: [
      "Tests mocking the Admin API covering tools and error modes (throttle/userErrors/not-found).",
      "Session-token and webhook-HMAC verification tests (valid accepted, forged rejected); a live dev-store verification.",
    ],
    demoRequirements: [
      "Live demo on a dev store: OAuth install, discovery and a grounded cited answer, a guarded action completed only after merchant approval, and shop isolation.",
      "Show webhook processing and a guardrail rejecting an invalid action.",
    ],
    gradingRubric: [
      { criterion: "Real Shopify integration", weight: 25, description: "Genuine OAuth, Admin APIs, webhooks, rate-limit handling — verified live, not mocked." },
      { criterion: "AI quality over real data", weight: 20, description: "Grounded, cited discovery and order assistance over real store data." },
      { criterion: "Safety: guardrails & approval", weight: 20, description: "Guardrails against live data and server-enforced audited merchant approval." },
      { criterion: "Isolation, webhooks & security", weight: 15, description: "Shop isolation, verified idempotent webhooks, managed secrets, PII protection." },
      { criterion: "Testing", weight: 10, description: "Mocked-API tests of tools/error modes plus auth/webhook verification and live checks." },
      { criterion: "Live demo & documentation", weight: 10, description: "Convincing live dev-store demo and clear integration docs." },
    ],
  },
  {
    atDay: 180,
    title: "Month 6 Assessment — Production-Ready Shopify AI Agent Portfolio Project",
    overview:
      "Assesses the program capstone: the Shopify AI agent made production-ready and presented as a portfolio project. Graded across three dimensions — AI quality, real Shopify integration, and production operations (observability, reliability, deployment, security, cost) — plus portfolio/presentation and career readiness.",
    technicalRequirements: [
      "The Phase 5 assistant deployed via CI/CD (with a test + eval gate) using a safe release and working rollback.",
      "Full observability: traces (agent/LLM/retrieval/Shopify), metrics/dashboards, and alerts tied to SLOs.",
      "System-level reliability: timeouts, bounded retries, circuit breaker, and graceful degradation.",
      "Security hardening (managed secrets, least privilege, verified AI attack surface) and cost tracking/control.",
      "Safe production data handling: backward-compatible migrations and a tested backup restore.",
    ],
    architectureRequirements: [
      "A containerised, stateless, horizontally scalable service with heavy work on queues/workers.",
      "Environment-based config with startup validation and dev/stage/prod parity.",
      "A documented production architecture and an operational runbook.",
    ],
    securityRequirements: [
      "No secrets in code/images/logs; least privilege across scopes/tokens/DB; shop isolation preserved.",
      "AI attack surface (injection containment, tool authorization, approval) re-verified under production config.",
      "A completed pre-launch security review with critical findings fixed.",
    ],
    testingRequirements: [
      "The full acceptance suite (automated: tests + eval gate) plus live verification across quality, integration, and operations.",
      "Exercised rollback and a tested restore; fault-injection confirming graceful degradation.",
    ],
    demoRequirements: [
      "Live demo across all three dimensions: a grounded answer and guarded approved action (quality + integration), and an operations view (a trace/dashboard plus a real rollback).",
      "A presentation that defends key decisions, trade-offs, and limitations under questioning.",
    ],
    gradingRubric: [
      { criterion: "AI quality", weight: 15, description: "Grounded, accurate discovery/order/knowledge behaviour with the eval gate green." },
      { criterion: "Real Shopify integration", weight: 20, description: "Genuine Admin APIs, webhooks, guarded actions, merchant approval, and shop isolation — live." },
      { criterion: "Observability & reliability", weight: 20, description: "Full tracing/metrics/alerts and safe graceful degradation verified by fault injection." },
      { criterion: "Deployment & operations", weight: 15, description: "CI/CD with verified rollback, scaling/statelessness, safe migrations, and tested restore." },
      { criterion: "Security & cost", weight: 10, description: "Managed secrets, least privilege, verified AI surface, and tracked/controlled cost." },
      { criterion: "Portfolio, demo & career readiness", weight: 20, description: "Polished README/architecture/case study, defended live demo, aligned resume/profiles, and launch plan." },
    ],
  },
];
