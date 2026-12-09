import type { DaySpec } from "./types.js";
import { res } from "./resources.js";
import { day, baseCompletion, T } from "./authoring.js";

// Phase 6 — Days 151–180: Production Engineering, Observability, Deployment, Portfolio & Interview Prep.
export const phase6Days: DaySpec[] = [
  day({
    day: 151,
    topic: "Production Readiness & the Twelve-Factor App",
    summary: "Adopt the mindset and principles that separate a demo from a production service.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 150 capstone", "Day 120 platform"],
    dependsOn: [150],
    objectives: [
      "Define what 'production-ready' means for an AI service.",
      "Apply twelve-factor principles (config, statelessness, logs, disposability).",
      "Audit the capstone against a production-readiness checklist.",
      "Prioritise the gaps Phase 6 will close.",
    ],
    theory: [
      { kind: "concept", heading: "From demo to product", body: "Production readiness means a service that others can depend on: observable (you can see what it's doing), reliable (handles failure), deployable (repeatable, rollback-able), secure, cost-controlled, and documented. A working demo lacks most of these. Phase 6 turns your Shopify AI assistant into a dependable product and a portfolio centrepiece." },
      { kind: "concept", heading: "Twelve-factor principles", body: "The twelve-factor app codifies production hygiene: store config in the environment (not code), keep processes stateless (state in backing services), treat logs as event streams, make processes disposable (fast startup, graceful shutdown), and keep dev/prod parity. These directly shape how you'll deploy and scale the assistant." },
    ],
    examples: [
      { title: "Production-readiness checklist (excerpt)", language: "text", code: `[ ] Observability: structured logs, metrics, traces (incl. LLM/agent + Shopify)
[ ] Reliability: retries, timeouts, graceful degradation, fail-safe actions
[ ] Deploy: containerised, config in env, CI/CD, rollback
[ ] Security: secrets managed, least privilege, isolation (Day 160)
[ ] Cost: token/cost tracked + controlled
[ ] Docs: README, architecture, runbook`, explanation: "A concrete readiness checklist — each item becomes Phase 6 work turning the capstone into a product." },
    ],
    resources: [
      res("twelveFactor", "Read the twelve-factor app methodology."),
      res("otel", "Preview observability (covered next).", "reference"),
      res("docker", "Preview containerisation (later this phase).", "reference"),
    ],
    exercises: [
      { title: "Readiness audit", problem: "Audit your capstone against a production-readiness checklist and prioritise the gaps.", requirements: ["Work through the checklist", "Honest status per item", "Prioritised gap list", "Map gaps to Phase 6 days"], expectedOutput: "A readiness audit with prioritised gaps mapped to the phase plan.", difficulty: "medium", completionCriteria: ["Honest audit", "Gaps prioritised"], hints: ["Be candid — demos fail most items", "Observability/deploy are usually biggest gaps"] },
      { title: "Twelve-factor review", problem: "Review your app against the twelve factors and note violations (e.g. config in code, stateful processes).", requirements: ["Review each factor", "Note violations", "Plan fixes"], expectedOutput: "A twelve-factor review with concrete violations and fixes.", difficulty: "medium", completionCriteria: ["Violations identified", "Fixes planned"], hints: ["Config should be in env (Day 15)", "Statelessness enables scaling"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What distinguishes a production-ready service from a working demo?", answer: "A production-ready service is observable (you can see its behaviour), reliable (handles failure), repeatably deployable with rollback, secure, cost-controlled, and documented — so others can depend on it. A demo merely works once in controlled conditions and typically lacks all of these operational properties." },
      { type: "technical", prompt: "Why does the twelve-factor app store config in the environment, not in code?", answer: "So the same build runs across environments (dev/stage/prod) by changing only env vars, secrets stay out of the codebase/version control, and config changes don't require a code change/redeploy — enabling clean dev/prod parity and safer deployments." },
      { type: "scenario", prompt: "Your capstone keeps session state in process memory. Why is that a production problem?", answer: "It violates statelessness: you can't run multiple instances (state isn't shared), can't restart/redeploy without losing state, and can't scale horizontally. State belongs in a backing service (DB/cache) so processes stay disposable and scalable." },
    ],
    deliverable: { type: "documentation", title: "Production-readiness audit", description: "A readiness-checklist audit and twelve-factor review of the capstone, with prioritised gaps mapped to the Phase 6 plan." },
    completion: ["You can define production readiness for an AI service.", "The capstone is audited against a readiness checklist and the twelve factors.", "Gaps are prioritised and mapped to the phase.", ...baseCompletion],
  }),

  day({
    day: 152,
    topic: "Observability Fundamentals: Logs, Metrics & Traces",
    summary: "Instrument the service with the three pillars of observability using OpenTelemetry.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 16 logging", "Day 151 readiness"],
    dependsOn: [151, 16],
    objectives: [
      "Distinguish logs, metrics, and traces and when each is used.",
      "Instrument the service with OpenTelemetry (traces + metrics).",
      "Propagate trace context across requests and external calls.",
      "View a request's end-to-end trace.",
    ],
    theory: [
      { kind: "concept", heading: "The three pillars", body: "Logs are discrete events (what happened), metrics are aggregated numbers over time (how much/how fast — request rate, latency, errors), and traces follow a single request across components (where time went, what called what). Together they answer 'is it healthy?', 'what broke?', and 'why is this request slow?'. OpenTelemetry is the vendor-neutral standard for emitting all three." },
      { kind: "concept", heading: "Tracing and context propagation", body: "A trace is a tree of spans (units of work) sharing a trace id. Context propagation carries the trace id across function calls and external requests (to Shopify, the LLM) so one request's full journey is a single connected trace. This is how you debug latency and failures in a distributed path." },
    ],
    examples: [
      { title: "A span around an operation (sketch)", code: `await tracer.startActiveSpan("shopify.productSearch", async (span) => {
  span.setAttribute("shop", ctx.shop);
  try { return await shopifyQuery(ctx.shop, PRODUCT_SEARCH, vars); }
  catch (e) { span.recordException(e); span.setStatus({ code: ERROR }); throw e; }
  finally { span.end(); }
});`, explanation: "Spans capture an operation's timing, attributes, and errors; nested spans form the request's trace." },
    ],
    resources: [
      res("otel", "Read OpenTelemetry concepts: traces, metrics, context propagation."),
      res("node", "Reference instrumenting a Node service.", "reference"),
      res("twelveFactor", "Logs as event streams.", "reference"),
    ],
    exercises: [
      { title: "Instrument with OpenTelemetry", problem: "Add OpenTelemetry tracing (and basic metrics) to your service and view an end-to-end request trace.", requirements: ["Traces around key operations", "Context propagated across external calls", "Basic metrics (latency, errors)", "View a full trace"], expectedOutput: "A request produces a connected end-to-end trace with timing.", difficulty: "hard", completionCriteria: ["End-to-end trace works", "Context propagated"], hints: ["Span the agent loop, tools, Shopify, LLM calls", "Propagate context into async work"] },
      { title: "Three-pillars mapping", problem: "For three real questions ('is it up?', 'what error spiked?', 'why slow?') decide which pillar answers each and ensure you emit it.", requirements: ["Map questions to pillars", "Confirm the signal is emitted", "Note gaps"], expectedOutput: "A mapping proving your instrumentation can answer each question.", difficulty: "medium", completionCriteria: ["Mapping correct", "Signals emitted"], hints: ["Up = metrics; error = logs+metrics; slow = traces", "Fill any gap"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What question does each of logs, metrics, and traces best answer?", answer: "Logs answer 'what exactly happened' (discrete events/errors); metrics answer 'how is it behaving overall' (rates, latency, error ratios over time); traces answer 'why is this particular request slow/failing' (where time went across components). You need all three for full observability." },
      { type: "technical", prompt: "What is context propagation and why does it matter for tracing?", answer: "It carries the trace id (and span context) across function calls and external requests so all work for one request shares a trace and connects into a single tree. Without it, each component's spans are disconnected, and you can't see a request's end-to-end journey across services." },
      { type: "scenario", prompt: "A user reports the assistant is 'sometimes slow'. Which pillar do you reach for and how?", answer: "Traces: find slow requests and inspect their spans to see where time went — the LLM call, a Shopify query, retrieval, etc. Metrics show that latency is elevated and how often; traces explain why for specific requests, pinpointing the bottleneck." },
    ],
    deliverable: { type: "feature", title: "OpenTelemetry instrumentation", description: "The service instrumented with OpenTelemetry traces (context propagated across external calls) and basic metrics, producing connected end-to-end request traces." },
    completion: ["You can distinguish and emit logs, metrics, and traces.", "End-to-end traces work with context propagation.", "You can map operational questions to the right pillar.", ...baseCompletion],
  }),

  day({
    day: 153,
    topic: "AI-Specific Observability: Tracing LLM & Agent Behaviour",
    summary: "Make the AI's behaviour observable — token usage, cost, latency, tool calls, and decisions.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 152 observability", "Day 45 agent tracing"],
    dependsOn: [152, 45],
    objectives: [
      "Trace LLM calls and agent steps with AI-specific attributes.",
      "Track token usage, cost, and latency per request and model.",
      "Capture tool calls, decisions, and outcomes for debugging.",
      "Avoid logging sensitive prompt/PII content.",
    ],
    theory: [
      { kind: "concept", heading: "Observing non-determinism", body: "AI systems are non-deterministic, so observability is even more vital: trace each LLM call (model, tokens in/out, cost, latency, stop reason) and each agent step (which tool, inputs/outputs shape, decision) — building on Day 45's agent tracing. This lets you debug 'why did it do that?', attribute cost, and spot regressions in behaviour." },
      { kind: "mistakes", heading: "AI-observability mistakes", body: "Not tracking tokens/cost (surprise bills), logging full prompts/PII (privacy/leak), no per-step agent trace (undebuggable loops), and treating AI calls like opaque HTTP calls (missing model/token/stop-reason attributes)." },
    ],
    examples: [
      { title: "LLM span attributes (sketch)", language: "text", code: `span "llm.generate": { model, prompt_tokens, completion_tokens, cost_usd, latency_ms, stop_reason }
span "agent.step": { step_n, tool_name, decision, outcome }   // NOT full prompt/PII
aggregate: tokens & cost per request / per model / per feature`, explanation: "AI-specific attributes make cost, latency, and decisions observable without logging sensitive content." },
    ],
    resources: [
      res("otel", "Reference custom span attributes for AI.", "reference"),
      res("anthropic", "Reference token usage in responses.", "reference"),
      res("owaspCheat", "Avoid logging prompts/PII.", "reference"),
    ],
    exercises: [
      { title: "AI tracing + cost tracking", problem: "Add AI-specific spans/attributes (tokens, cost, latency, model, tool calls) and aggregate cost per request/model.", requirements: ["LLM + agent-step spans", "Token/cost/latency tracked", "Per-request + per-model cost", "No prompt/PII logged"], expectedOutput: "You can see tokens, cost, latency, and decisions per request without leaking content.", difficulty: "hard", completionCriteria: ["Cost/tokens tracked", "No sensitive content logged"], hints: ["Read token usage from the API response", "Record decisions, not raw prompts"] },
      { title: "Debug from the trace", problem: "Use the AI trace to diagnose a bad agent outcome (e.g. wrong tool / too many steps) end to end.", requirements: ["Reproduce a bad outcome", "Diagnose from the trace", "Identify the root cause", "No content leak"], expectedOutput: "A root-cause diagnosis derived from the AI trace.", difficulty: "medium", completionCriteria: ["Diagnosed from trace", "Root cause found"], hints: ["Look at the step sequence", "Check tool inputs/outputs shapes"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is observability especially important for AI systems?", answer: "Because they're non-deterministic — the same input can yield different behaviour. Tracing each LLM call and agent step (model, tokens, cost, decisions, outcomes) is the only way to debug 'why did it do that?', attribute cost, and detect behavioural regressions, which opaque metrics alone can't explain." },
      { type: "technical", prompt: "What attributes should an LLM-call span carry, and what must it not?", answer: "It should carry model, input/output tokens, cost, latency, and stop reason (and the agent step's tool/decision/outcome). It must not log full prompts or customer PII — record shapes/decisions and redacted summaries instead, since traces are retained and widely accessible." },
      { type: "scenario", prompt: "Your monthly LLM bill spikes unexpectedly. How does AI observability find the cause?", answer: "Per-request/per-model/per-feature token and cost tracking reveals which feature or request pattern is consuming tokens — e.g. an agent looping with many steps or oversized context — letting you attribute and fix the cost driver rather than guessing." },
    ],
    deliverable: { type: "feature", title: "AI-specific observability", description: "LLM and agent-step spans with token/cost/latency/model/tool attributes, per-request and per-model cost aggregation, and no logged prompts/PII — usable to debug agent behaviour." },
    completion: ["LLM calls and agent steps are traced with AI-specific attributes.", "Tokens, cost, and latency are tracked per request/model.", "No prompts or PII are logged; traces are usable for debugging.", ...baseCompletion],
  }),

  day({
    day: 154,
    topic: "Evaluation in Production: Online Eval, Feedback & Drift",
    summary: "Keep measuring AI quality after launch — with live signals, user feedback, and drift detection.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 89 eval", "Day 153 AI observability"],
    dependsOn: [89, 153],
    objectives: [
      "Extend offline eval (Phase 3) into continuous production evaluation.",
      "Capture user feedback signals and tie them to traces.",
      "Detect quality drift and regressions over time.",
      "Guard changes with an eval gate in CI.",
    ],
    theory: [
      { kind: "concept", heading: "Eval doesn't stop at launch", body: "Offline eval (Day 89) measures quality before shipping; production needs continuous evaluation: sample live interactions for automated/human grading, collect user feedback (thumbs, corrections), and monitor quality metrics for drift (inputs or behaviour shifting over time). An eval gate in CI prevents shipping regressions. This closes the loop so quality is maintained, not just measured once." },
      { kind: "mistakes", heading: "Production-eval mistakes", body: "Measuring quality only pre-launch, no feedback capture (blind to real failures), no drift detection (silent degradation), and shipping prompt/model changes without an eval gate (regressions reach users)." },
    ],
    examples: [
      { title: "Production eval loop (sketch)", language: "text", code: `online: sample interactions -> auto/human grade -> quality metrics over time (watch drift)
feedback: thumbs/corrections -> linked to trace id -> triage failures
CI gate: run the eval set on prompt/model change -> block if score regresses`, explanation: "Continuous grading + feedback + a CI eval gate keep quality from silently degrading after launch." },
    ],
    resources: [
      res("ragSurvey", "Reference evaluation methodology.", "reference"),
      res("otel", "Reference tying feedback to traces.", "reference"),
      res("github", "Reference CI gates.", "reference"),
    ],
    exercises: [
      { title: "Production eval + feedback", problem: "Sample live interactions for grading, capture user feedback tied to trace ids, and track quality over time.", requirements: ["Sample + grade live interactions", "Feedback linked to traces", "Quality metric over time", "Drift/regression visible"], expectedOutput: "Live quality is continuously measured with feedback and drift visibility.", difficulty: "hard", completionCriteria: ["Online eval works", "Feedback tied to traces"], hints: ["Reuse the Day 89 eval harness online", "Link feedback by trace id (Day 153)"] },
      { title: "Eval gate in CI", problem: "Add a CI gate that runs the eval set on prompt/model changes and blocks regressions.", requirements: ["Eval runs in CI", "Threshold/baseline", "Blocks on regression", "Reports the score"], expectedOutput: "Quality-regressing changes are blocked before merge.", difficulty: "medium", completionCriteria: ["Gate blocks regressions", "Score reported"], hints: ["Fail the job below baseline", "Keep the eval set in version control"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why isn't offline evaluation enough once the system is in production?", answer: "Real inputs, user behaviour, and model/data can shift over time (drift), and real failures appear that your offline set didn't cover. Continuous online evaluation plus user feedback catches regressions and drift after launch, so quality is maintained rather than assumed from a one-time pre-launch measurement." },
      { type: "technical", prompt: "How does an eval gate in CI protect quality?", answer: "It runs your evaluation set against prompt/model/code changes and fails the build if the score regresses below a baseline — preventing quality-degrading changes from merging/shipping, the same discipline as a test suite but for AI output quality." },
      { type: "scenario", prompt: "Users increasingly thumbs-down answers but your dashboards look fine. What's missing and how do you investigate?", answer: "You're missing feedback-driven evaluation and drift detection. Tie the thumbs-down to trace ids to inspect those specific interactions, grade a sample, and compare quality metrics over time — the negative feedback is the signal your aggregate dashboards don't surface." },
    ],
    deliverable: { type: "feature", title: "Production evaluation loop", description: "Continuous online grading of sampled interactions, user feedback linked to trace ids, quality/drift monitoring, and a CI eval gate that blocks regressions." },
    completion: ["Live quality is continuously evaluated with feedback tied to traces.", "Drift/regressions are visible over time.", "A CI eval gate blocks quality regressions.", ...baseCompletion],
  }),

  day({
    day: 155,
    topic: "Reliability: Timeouts, Retries & Graceful Degradation",
    summary: "Make the whole system fail gracefully under partial failure — not just individual calls.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 24 resilience", "Day 147 robustness"],
    dependsOn: [24, 147],
    objectives: [
      "Apply timeouts, retries, and circuit breakers system-wide.",
      "Design graceful degradation for dependency failures (LLM, Shopify, vector DB).",
      "Ensure user-facing failures are honest and safe.",
      "Verify reliability with fault injection.",
    ],
    theory: [
      { kind: "concept", heading: "System-level reliability", body: "Beyond per-call retries (Day 24), production reliability means the whole system degrades gracefully: timeouts everywhere (no hanging requests), bounded retries with backoff, circuit breakers to stop hammering a failing dependency, and fallbacks (e.g. if retrieval fails, answer without it and say so; if the LLM is down, return an honest error). The goal: partial failure produces degraded-but-safe behaviour, not a crash or a wrong action." },
      { kind: "mistakes", heading: "Reliability mistakes", body: "No timeouts (hung requests exhaust resources), unbounded retries (amplify outages), no circuit breaker (retry storms), and degradation that silently returns wrong/ungrounded answers instead of honest ones." },
    ],
    examples: [
      { title: "Degradation policy (sketch)", language: "text", code: `vector DB down   -> answer without retrieval + flag lower confidence / refuse if grounding required
LLM timeout      -> bounded retry -> else honest "try again" (never a fabricated answer)
Shopify throttled-> backoff; if persistent, degrade to cached/read-only + inform
circuit open     -> fail fast instead of piling onto a down dependency`, explanation: "Each dependency failure maps to a safe, honest degraded behaviour — never a wrong or fabricated result." },
    ],
    resources: [
      res("node", "Reference timeouts/abort signals.", "reference"),
      res("statusCodes", "Reference honest error responses.", "reference"),
      res("otel", "Observe failures/degradation.", "reference"),
    ],
    exercises: [
      { title: "System-wide reliability", problem: "Add timeouts, bounded retries, and a circuit breaker, with a graceful-degradation policy per dependency.", requirements: ["Timeouts on all external calls", "Bounded retries + backoff", "Circuit breaker", "Per-dependency degradation policy"], expectedOutput: "Dependency failures produce degraded-but-safe behaviour, not crashes or wrong answers.", difficulty: "hard", completionCriteria: ["No hangs/retry storms", "Safe honest degradation"], hints: ["Reuse Day 24 backoff + Day 25 breaker", "Degradation must stay honest/grounded"] },
      { title: "Fault injection", problem: "Inject dependency failures (LLM/Shopify/vector DB down or slow) and verify the system degrades correctly.", requirements: ["Inject ≥3 failure types", "Verify degradation policy", "Confirm honest user-facing behaviour", "Observe via traces"], expectedOutput: "Fault injection confirms graceful, honest degradation.", difficulty: "medium", completionCriteria: ["Degradation verified", "Honest behaviour"], hints: ["Force timeouts/errors", "Check no fabricated answers slip through"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What does 'graceful degradation' mean for this AI system?", answer: "When a dependency fails, the system continues in a reduced but safe and honest mode rather than crashing or producing wrong output — e.g. answering without retrieval while flagging lower confidence (or refusing if grounding is required), or returning an honest 'try again' when the LLM is down, never a fabricated answer." },
      { type: "technical", prompt: "Why add a circuit breaker on top of retries with backoff?", answer: "Retries alone, when a dependency is truly down, create retry storms that amplify the outage and waste resources. A circuit breaker trips after repeated failures and fails fast for a cooldown, protecting both your system and the struggling dependency, then probes for recovery." },
      { type: "scenario", prompt: "The vector DB goes down. What's the correct degraded behaviour for a RAG answer?", answer: "Don't crash or answer ungrounded as if confident: either answer from the model while clearly flagging reduced confidence/no sources, or — if the feature requires grounding — refuse honestly ('I can't look that up right now'). The failure must never produce a confident fabricated answer." },
    ],
    deliverable: { type: "feature", title: "System-level reliability", description: "Timeouts, bounded retries, and a circuit breaker across external calls, a per-dependency graceful-degradation policy that stays honest, verified by fault injection and observable in traces." },
    completion: ["Timeouts, bounded retries, and a circuit breaker are applied system-wide.", "Each dependency failure degrades to safe, honest behaviour.", "Reliability is verified by fault injection.", ...baseCompletion],
  }),

  day({
    day: 156,
    topic: "Metrics, Dashboards, SLIs & SLOs",
    summary: "Define what 'healthy' means numerically and build dashboards to watch it.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 152 observability"],
    dependsOn: [152],
    objectives: [
      "Define SLIs and SLOs for the AI product.",
      "Build dashboards for latency, errors, cost, and quality.",
      "Choose indicators that reflect user experience.",
      "Set error budgets to guide decisions.",
    ],
    theory: [
      { kind: "concept", heading: "SLIs, SLOs, error budgets", body: "An SLI is a measured indicator of service health (e.g. p95 latency, error rate, grounded-answer rate); an SLO is the target for it (e.g. p95 < 2s, 99.5% success). The gap below 100% is the error budget — how much unreliability you can spend. Good SLIs reflect user experience (latency, correctness), not just machine stats. Dashboards make these continuously visible." },
      { kind: "mistakes", heading: "Metrics mistakes", body: "Vanity metrics that don't reflect UX, averages hiding tail latency (use p95/p99), no quality SLI for an AI product, and dashboards no one reads/alerts on." },
    ],
    examples: [
      { title: "SLIs/SLOs for the assistant (sketch)", language: "text", code: `SLI p95 response latency   SLO < 2s
SLI request success rate    SLO >= 99.5%
SLI grounded-answer rate    SLO >= target (AI quality, Day 154)
SLI cost per request        budget/alert threshold
error budget = 100% - SLO  -> spend guides release risk`, explanation: "Health is defined numerically with user-facing SLIs (incl. an AI-quality SLI) and targets, not just infra stats." },
    ],
    resources: [
      res("otel", "Reference metrics for dashboards.", "reference"),
      res("twelveFactor", "Operational discipline.", "reference"),
      res("ragSurvey", "Quality as an SLI.", "reference"),
    ],
    exercises: [
      { title: "Define SLIs/SLOs + dashboard", problem: "Define SLIs/SLOs (incl. an AI-quality one) and build a dashboard showing latency, errors, cost, and quality.", requirements: ["≥4 SLIs with SLO targets", "A quality SLI", "Use percentiles for latency", "A readable dashboard"], expectedOutput: "A dashboard tracking user-facing health against targets.", difficulty: "medium", completionCriteria: ["SLIs reflect UX", "Dashboard readable"], hints: ["p95/p99, not averages", "Include an AI-quality SLI"] },
      { title: "Error budget policy", problem: "Set error budgets from your SLOs and write a short policy for what happens when one is exhausted.", requirements: ["Error budget per SLO", "Policy on exhaustion", "Tie to release decisions"], expectedOutput: "Error budgets with a policy guiding release risk.", difficulty: "easy", completionCriteria: ["Budgets defined", "Policy sensible"], hints: ["Budget = 100% - SLO", "Exhausted budget → slow risky releases"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What's the difference between an SLI, an SLO, and an error budget?", answer: "An SLI is a measured health indicator (e.g. p95 latency); an SLO is its target (e.g. p95 < 2s); the error budget is the allowed shortfall from 100% (e.g. 0.5% if the SLO is 99.5% success) — a quantified amount of unreliability you can 'spend' to guide release/risk decisions." },
      { type: "technical", prompt: "Why report p95/p99 latency rather than the average?", answer: "Averages hide the tail: a good average can coexist with many users experiencing slow requests. p95/p99 reveal the experience of the slowest 5%/1%, which is where user pain and SLO violations actually occur, so they reflect real UX far better." },
      { type: "scenario", prompt: "Why should an AI product dashboard include a quality SLI, not just latency/errors?", answer: "Because an AI product can be fast and error-free yet give wrong or ungrounded answers — a quality failure invisible to infra metrics. A quality SLI (e.g. grounded-answer rate from Day 154) makes answer quality a first-class, watched health signal alongside latency and errors." },
    ],
    deliverable: { type: "documentation", title: "SLIs/SLOs, dashboard & error budgets", description: "Defined SLIs/SLOs (including an AI-quality SLI) with a readable dashboard of latency/errors/cost/quality and an error-budget policy guiding release risk." },
    completion: ["User-facing SLIs/SLOs (incl. quality) are defined with targets.", "A dashboard tracks latency, errors, cost, and quality.", "Error budgets and a policy guide release decisions.", ...baseCompletion],
  }),

  day({
    day: 157,
    topic: "Alerting & Incident Response",
    summary: "Turn signals into timely alerts and handle incidents without chaos.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 156 SLIs/SLOs"],
    dependsOn: [156],
    objectives: [
      "Define actionable alerts tied to SLOs and key failures.",
      "Avoid alert fatigue (alert on symptoms, not noise).",
      "Write a basic incident-response runbook.",
      "Practice a simulated incident.",
    ],
    theory: [
      { kind: "concept", heading: "Alerting that works", body: "Alerts should fire on user-impacting symptoms (SLO breach, error spike, webhook-processing failure, cost spike) and be actionable — each alert should tell you what's wrong and roughly what to do. Alerting on every blip causes fatigue and ignored alerts. A runbook (common failures → steps) turns a 3am page into a procedure rather than panic." },
      { kind: "mistakes", heading: "Alerting mistakes", body: "Alerting on causes not symptoms (noisy), no runbook (every incident improvised), no severity levels, and alerts with no owner or action." },
    ],
    examples: [
      { title: "Alert + runbook entry (sketch)", language: "text", code: `ALERT p95 latency > SLO for 5m  -> sev2 -> check LLM/Shopify spans for the bottleneck
ALERT webhook failures > 0 (5m) -> sev2 -> inspect handler logs; replay failed webhooks
ALERT cost/req > budget          -> sev3 -> check for agent looping / oversized context
runbook: symptom -> likely cause -> first checks -> mitigation -> escalation`, explanation: "Symptom-based, actionable alerts with severities, backed by a runbook mapping symptoms to steps." },
    ],
    resources: [
      res("otel", "Reference alerting on metrics.", "reference"),
      res("twelveFactor", "Operational practice.", "reference"),
      res("shopifyWebhooks", "Webhook-failure alerting.", "reference"),
    ],
    exercises: [
      { title: "Alerts + runbook", problem: "Define a small set of actionable, symptom-based alerts tied to SLOs and write a runbook for them.", requirements: ["Symptom-based alerts", "Severities + owners", "A runbook per alert", "Tied to SLOs/key failures"], expectedOutput: "Actionable alerts with a runbook mapping each to response steps.", difficulty: "medium", completionCriteria: ["Alerts actionable", "Runbook usable"], hints: ["Alert on user impact, not every metric", "Each alert → first checks + mitigation"] },
      { title: "Incident drill", problem: "Simulate an incident (e.g. latency SLO breach) and follow your runbook end to end.", requirements: ["Trigger a simulated incident", "Follow the runbook", "Diagnose via observability", "Write a short post-incident note"], expectedOutput: "A drill proving the alert+runbook lead to diagnosis and mitigation.", difficulty: "medium", completionCriteria: ["Runbook followed", "Post-incident note written"], hints: ["Use your traces/dashboards to diagnose", "Note what to improve"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why alert on symptoms rather than causes?", answer: "Symptom-based alerts (SLO breach, error spike, user-impacting failures) catch problems however they arise and reflect real user impact, whereas cause-based alerts multiply (many causes, much noise) and cause fatigue. You alert on what hurts users, then use observability to find the cause." },
      { type: "technical", prompt: "What makes an alert actionable, and why does a runbook matter?", answer: "An actionable alert states the symptom, its severity, and points toward what to check/do, with an owner. A runbook maps symptoms to likely causes, first checks, mitigation, and escalation — so responders follow a procedure under pressure instead of improvising, shortening time-to-recovery." },
      { type: "scenario", prompt: "Your team is ignoring alerts because they fire constantly. How do you fix it?", answer: "Cut alert fatigue: alert only on user-impacting symptoms tied to SLOs (not every metric blip), add severities and thresholds/durations to suppress transient noise, ensure each alert is actionable with an owner, and remove or tune noisy ones — so remaining alerts are trusted and acted on." },
    ],
    deliverable: { type: "documentation", title: "Alerting + incident runbook", description: "A set of symptom-based, actionable alerts (with severities/owners) tied to SLOs and key failures, a runbook mapping each to response steps, and a post-incident note from a drill." },
    completion: ["Alerts are symptom-based, actionable, and tied to SLOs.", "A runbook maps alerts to response steps.", "An incident drill was run with a post-incident note.", ...baseCompletion],
  }),

  day({
    day: 158,
    topic: "Cost Management & Optimization",
    summary: "Control and reduce the ongoing cost of running an LLM-powered product.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 153 cost tracking", "Day 84 caching"],
    dependsOn: [153, 84],
    objectives: [
      "Attribute cost to features/requests and find the drivers.",
      "Apply cost levers: prompt/context size, caching, model choice, step limits.",
      "Set budgets and cost alerts.",
      "Trade off cost vs quality deliberately.",
    ],
    theory: [
      { kind: "concept", heading: "Cost is a first-class concern", body: "LLM calls cost money per token, so cost scales with usage and can surprise you. Using the cost tracking from Day 153, attribute spend to features and reduce it with levers: trim prompt/context size, cache repeated work (prompt/response/embedding caches, Day 84), choose the right model for each task (cheaper models where quality allows), and cap agent steps. Each lever trades off against quality/latency and should be chosen deliberately." },
      { kind: "mistakes", heading: "Cost mistakes", body: "No cost attribution (can't target the driver), oversized context 'just in case', using the biggest model everywhere, unbounded agent loops, and cutting cost so hard quality drops below the bar." },
    ],
    examples: [
      { title: "Cost levers (sketch)", language: "text", code: `attribute: cost per feature/request (Day 153) -> target the top driver
levers: smaller context/prompt | cache repeats | right-size model per task | cap steps
guard: budget + alert (Day 157); A/B the cheaper option against the quality SLI`, explanation: "Attribute first, then pull the levers that cut the biggest driver — validated against the quality SLI." },
    ],
    resources: [
      res("anthropic", "Reference token pricing/usage + model choice.", "reference"),
      res("redis", "Reference caching to cut cost.", "reference"),
      res("otel", "Reference cost metrics/alerts.", "reference"),
    ],
    exercises: [
      { title: "Attribute + optimise cost", problem: "Attribute cost to features, identify the top driver, and apply levers to reduce it without dropping below your quality SLI.", requirements: ["Cost attribution by feature", "Identify top driver", "Apply ≥2 levers", "Quality stays above SLI"], expectedOutput: "Measurable cost reduction with quality held above target.", difficulty: "hard", completionCriteria: ["Cost reduced", "Quality maintained"], hints: ["Context size + caching are common wins", "Validate against the Day 154/156 quality SLI"] },
      { title: "Budgets + cost alerts", problem: "Set a cost budget and alerts, and A/B a cheaper model/config against the quality SLI.", requirements: ["Budget + cost alert", "A/B cheaper option vs quality", "Decision recorded"], expectedOutput: "A cost guard plus a deliberate cost/quality decision.", difficulty: "medium", completionCriteria: ["Budget/alert set", "Deliberate trade-off"], hints: ["Reuse Day 157 alerting", "Right-size model per task"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why must you attribute cost before optimising it?", answer: "Because optimisation should target the biggest driver; without per-feature/per-request cost attribution (Day 153) you'd guess and might optimise something marginal. Attribution shows where the money goes (e.g. one looping feature or oversized context), so you fix the driver that actually matters." },
      { type: "technical", prompt: "Name three levers to reduce LLM cost and their trade-offs.", answer: "Smaller prompt/context (risk: dropping needed info → quality), caching repeated work (risk: staleness, needs invalidation), and right-sizing the model per task (risk: a cheaper model may lower quality). Capping agent steps also helps (risk: cutting off needed reasoning). Each is a cost/quality or cost/latency trade-off." },
      { type: "scenario", prompt: "You cut context aggressively and the bill drops, but answers get worse. What principle did you violate?", answer: "Cost/quality trade-offs must be deliberate and validated against the quality SLI — you cut below the quality bar. Re-add the context the answers actually need (or cache instead), and A/B cheaper configs against the quality metric so savings never silently degrade output." },
    ],
    deliverable: { type: "feature", title: "Cost attribution & optimization", description: "Per-feature cost attribution, applied cost levers that measurably reduce spend while holding quality above the SLI, plus a budget with cost alerts and a recorded cost/quality decision." },
    completion: ["Cost is attributed to features and the top driver found.", "Levers reduce cost without dropping below the quality SLI.", "Budgets and cost alerts are in place.", ...baseCompletion],
  }),

  day({
    day: 159,
    topic: "Security Hardening & Secrets Management",
    summary: "Harden the production service: secrets, least privilege, and the AI-specific attack surface.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 14 OWASP", "Day 51 agent security"],
    dependsOn: [14, 51],
    objectives: [
      "Manage secrets properly (no secrets in code/images/logs).",
      "Apply least privilege across the system and Shopify scopes.",
      "Re-check the AI attack surface (injection, tool abuse) in production.",
      "Run a pre-launch security review.",
    ],
    theory: [
      { kind: "concept", heading: "Production security", body: "Harden before launch: secrets live in a secret manager / env (never in code, images, or logs), least privilege everywhere (minimal Shopify scopes, scoped tokens, restricted DB access), and the AI-specific surface re-verified in production conditions — prompt injection containment, tool authorization, guardrails, approval, shop isolation. Consolidate the security work from across the program into one hardened posture and review." },
      { kind: "mistakes", heading: "Hardening mistakes", body: "Secrets baked into Docker images or logged, over-broad scopes/permissions, trusting internal calls without authorization, and assuming earlier AI-security measures still hold without re-checking under production config." },
    ],
    examples: [
      { title: "Security hardening checklist (excerpt)", language: "text", code: `[ ] Secrets in a manager/env; NONE in code/images/logs; rotation possible
[ ] Least privilege: minimal Shopify scopes, scoped tokens, limited DB perms
[ ] AI surface: injection contained, tool auth, guardrails, approval, shop isolation
[ ] Dependencies scanned; TLS everywhere; PII minimised + protected
[ ] Pre-launch security review done`, explanation: "A consolidated hardening checklist spanning secrets, least privilege, and the AI attack surface." },
    ],
    resources: [
      res("owaspTop10", "Re-apply to the production surface."),
      res("owaspCheat", "Secrets + least privilege.", "reference"),
      res("shopifyApps", "Minimal scopes / app security.", "reference"),
    ],
    exercises: [
      { title: "Harden + secrets", problem: "Move all secrets to a manager/env (none in code/images/logs), enforce least privilege, and verify the AI attack surface in production config.", requirements: ["Secrets externalised + rotatable", "Least privilege (scopes/tokens/DB)", "AI surface re-verified", "No secrets in images/logs"], expectedOutput: "A hardened service with managed secrets and verified AI-security controls.", difficulty: "hard", completionCriteria: ["No secrets in code/images/logs", "Least privilege enforced"], hints: ["Check the Docker image for baked secrets", "Re-run injection/tool-abuse tests in prod config"] },
      { title: "Pre-launch security review", problem: "Run a structured pre-launch security review against the checklist and fix findings.", requirements: ["Work through the checklist", "Document findings + severity", "Fix critical findings", "Re-verify"], expectedOutput: "A completed security review with critical findings fixed.", difficulty: "medium", completionCriteria: ["Review complete", "Critical findings fixed"], hints: ["Use the /security-review discipline", "Prioritise isolation + injection + secrets"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why must secrets never be baked into a Docker image or logged?", answer: "Images are distributed and layers are inspectable, and logs are retained and widely accessible — a secret in either leaks to anyone with image/log access and is hard to rotate. Secrets belong in a secret manager/env injected at runtime, kept out of code, images, and logs, and rotatable." },
      { type: "technical", prompt: "What does least privilege look like across this system?", answer: "Request only the Shopify scopes the app needs, use per-shop scoped tokens, restrict DB permissions to what each component requires, and authorize internal/tool calls rather than trusting them — so a compromise or bug has the smallest possible blast radius." },
      { type: "scenario", prompt: "Why re-verify prompt-injection containment and tool authorization in production rather than trusting earlier tests?", answer: "Production config can differ (real data, real scopes, different prompts/models, new tools), and earlier measures may have regressed or not cover live conditions. Re-verifying under production config confirms the AI attack surface is actually contained where it matters, not just in dev." },
    ],
    deliverable: { type: "feature", title: "Hardened, secret-managed service", description: "Secrets externalised to a manager/env (none in code/images/logs, rotatable), least privilege enforced across scopes/tokens/DB, the AI attack surface re-verified in production config, and a completed pre-launch security review with critical fixes." },
    completion: ["Secrets are managed; none in code, images, or logs.", "Least privilege is enforced across the system and Shopify scopes.", "The AI attack surface is re-verified and a security review is done.", ...baseCompletion],
  }),

  day({
    day: 160,
    topic: "Containerization with Docker",
    summary: "Package the service into a reproducible, secure container image.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 159 hardening"],
    dependsOn: [159],
    objectives: [
      "Write a multi-stage Dockerfile for the service.",
      "Produce a small, secure image (non-root, no secrets, minimal deps).",
      "Run the containerised app with env-based config.",
      "Understand image layers and caching.",
    ],
    theory: [
      { kind: "concept", heading: "Containers for reproducibility", body: "A container packages the app with its runtime so it runs the same everywhere (dev/prod parity). A multi-stage Dockerfile builds in one stage and copies only the artefacts into a slim runtime stage, yielding a small image. Security basics: run as non-root, no secrets baked in (inject via env — Day 159), pin base images, and minimise installed packages to shrink the attack surface." },
      { kind: "mistakes", heading: "Docker mistakes", body: "Giant images (whole build toolchain in the final image), running as root, secrets in the image, unpinned 'latest' base images, and poor layer ordering that defeats build caching." },
    ],
    examples: [
      { title: "Multi-stage Dockerfile (sketch)", language: "dockerfile", code: `FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build:client && npx prisma generate

FROM node:22-slim AS runtime
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app .
USER node                      # non-root
ENV NODE_ENV=production        # secrets via env at runtime, not baked
CMD ["node", "dist/server/index.js"]`, explanation: "Build stage + slim runtime stage, non-root, no secrets — a small, reproducible, safer image." },
    ],
    resources: [
      res("docker", "Read Dockerfile best practices and multi-stage builds."),
      res("twelveFactor", "Config via env; disposability.", "reference"),
      res("node", "Reference running Node in a container.", "reference"),
    ],
    exercises: [
      { title: "Containerise the service", problem: "Write a multi-stage Dockerfile producing a small, non-root image with no baked secrets, and run it with env config.", requirements: ["Multi-stage build", "Non-root user", "No secrets in the image", "Runs with env-based config"], expectedOutput: "A small, secure container image that runs the service.", difficulty: "medium", completionCriteria: ["Small non-root image", "No baked secrets"], hints: ["Copy only artefacts into runtime", "Pin the base image tag"] },
      { title: "Image audit", problem: "Inspect the image size/layers and confirm no secrets and sensible caching.", requirements: ["Check size + layers", "Confirm no secrets in any layer", "Verify layer caching helps rebuilds"], expectedOutput: "An audited image: small, secret-free, with effective caching.", difficulty: "medium", completionCriteria: ["No secrets in layers", "Reasonable size"], hints: ["Order layers: deps before source", "Inspect layers for leaked env/secrets"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why use a multi-stage Docker build?", answer: "To keep the final image small and secure: the build toolchain and dev dependencies live in a build stage, and only the needed artefacts are copied into a slim runtime stage. This shrinks image size and the attack surface versus shipping the whole build environment." },
      { type: "technical", prompt: "Name three security practices for a production container image.", answer: "Run as a non-root user, bake no secrets into the image (inject via env at runtime), and use pinned, minimal base images with few installed packages. Together they reduce the blast radius of a compromise and keep secrets out of distributable layers." },
      { type: "scenario", prompt: "Your image is 1.5GB and rebuilds are slow. What changes help most?", answer: "Use a multi-stage build with a slim runtime base (drop the build toolchain), install only production dependencies, and order layers so dependencies are cached separately from source (copy package files and install before copying the rest) — shrinking the image and speeding rebuilds via layer caching." },
    ],
    deliverable: { type: "feature", title: "Containerized service", description: "A multi-stage Dockerfile producing a small, non-root, secret-free image that runs the service with env-based config, plus an image audit of size/layers/secrets." },
    completion: ["A multi-stage Dockerfile produces a small, non-root image.", "No secrets are baked into any layer; config comes from env.", "The containerised service runs correctly.", ...baseCompletion],
  }),

  day({
    day: 161,
    topic: "Configuration & Environments",
    summary: "Manage dev/stage/prod configuration cleanly with environment parity.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 15 env config", "Day 160 Docker"],
    dependsOn: [160, 15],
    objectives: [
      "Separate config from code across environments.",
      "Validate configuration at startup (fail fast on misconfig).",
      "Keep dev/stage/prod parity while varying only config.",
      "Manage per-environment secrets safely.",
    ],
    theory: [
      { kind: "concept", heading: "Config across environments", body: "The same artefact (image) should run in dev, stage, and prod, differing only by configuration supplied via the environment (Day 15). Validate config at startup (e.g. with a schema) and fail fast on missing/invalid values rather than crashing mid-request. Keep environments as similar as possible (parity) so bugs surface before prod; manage each environment's secrets through its own secret store." },
      { kind: "mistakes", heading: "Config mistakes", body: "Env-specific code branches (drift), reading config lazily (fails deep in a request), big dev/prod differences (works in dev, breaks in prod), and sharing secrets across environments." },
    ],
    examples: [
      { title: "Validated startup config (sketch)", code: `const Env = z.object({
  NODE_ENV: z.enum(["development","staging","production"]),
  DATABASE_URL: z.string().url(),
  SHOPIFY_API_KEY: z.string().min(1),
  ANTHROPIC_API_KEY: z.string().min(1),
}).parse(process.env);   // fail fast at startup if misconfigured`, explanation: "Validate all required config once at startup; a misconfigured environment fails immediately, not mid-request." },
    ],
    resources: [
      res("twelveFactor", "Read config and dev/prod parity factors."),
      res("zod", "Validate config at startup.", "reference"),
      res("docker", "Supply config via env to the container.", "reference"),
    ],
    exercises: [
      { title: "Env config + validation", problem: "Externalise all config to the environment and validate it at startup, failing fast on misconfig.", requirements: ["Config via env for all environments", "Startup validation (schema)", "Fail fast on missing/invalid", "No env-specific code branches"], expectedOutput: "The same image runs across environments on config alone, failing fast if misconfigured.", difficulty: "medium", completionCriteria: ["Startup validation", "No env code branches"], hints: ["Reuse Day 15 + Zod", "Validate once at boot"] },
      { title: "Parity check", problem: "Document dev/stage/prod differences and reduce them to config-only where possible.", requirements: ["List environment differences", "Reduce to config-only", "Per-env secret handling", "Note irreducible differences"], expectedOutput: "Environments differing only by config, with differences documented.", difficulty: "medium", completionCriteria: ["Parity improved", "Per-env secrets"], hints: ["Same image everywhere", "Separate secret store per env"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why validate configuration at startup instead of when it's first used?", answer: "So a misconfigured environment fails fast and loudly at boot — before serving traffic — rather than crashing deep inside a request (or silently misbehaving) later. Startup validation makes misconfiguration an immediate, obvious failure instead of a subtle runtime bug." },
      { type: "technical", prompt: "How do you run the same image across dev/stage/prod safely?", answer: "Keep all environment-specific settings in configuration supplied via the environment (not code), with no env-specific code branches, and inject each environment's own secrets from its own secret store. The single artefact then behaves per environment based solely on config, preserving parity." },
      { type: "scenario", prompt: "Something works in dev but breaks in prod. How does environment parity help prevent this?", answer: "Large dev/prod differences let bugs hide until prod. Maximising parity — same image, same backing-service types, differences reduced to config — means code exercises prod-like conditions early (ideally in staging), so such bugs surface before reaching production." },
    ],
    deliverable: { type: "feature", title: "Environment configuration", description: "All config externalised to the environment with fail-fast startup validation, no env-specific code branches, per-environment secret handling, and documented dev/stage/prod parity." },
    completion: ["The same image runs across environments on config alone.", "Config is validated at startup and fails fast on misconfig.", "Dev/stage/prod parity is improved and documented.", ...baseCompletion],
  }),

  day({
    day: 162,
    topic: "Deployment, CI/CD & Rollbacks",
    summary: "Ship changes safely and repeatably with automated pipelines and fast rollback.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 160 Docker", "Day 154 eval gate"],
    dependsOn: [160, 154],
    objectives: [
      "Build a CI/CD pipeline (test, eval gate, build image, deploy).",
      "Use a safe release strategy (blue-green or canary) with rollback.",
      "Run database migrations safely in deploys.",
      "Deploy the containerised assistant to a real environment.",
    ],
    theory: [
      { kind: "concept", heading: "Repeatable, reversible deploys", body: "CI/CD automates the path from commit to production: run tests and the eval gate (Day 154), build the image, and deploy. Safe release strategies limit blast radius — blue-green (switch traffic between two environments) or canary (shift a small % first) — and crucially enable fast rollback when something's wrong. Deploys should be boring and reversible, not heroic events." },
      { kind: "concept", heading: "Migrations in deploys", body: "Schema changes (Prisma Migrate, Day 165) must deploy safely: prefer backward-compatible migrations so old and new code can coexist briefly during rollout, and never let a deploy leave the DB and code incompatible. Run migrations as an explicit, ordered step." },
    ],
    examples: [
      { title: "CI/CD pipeline (sketch)", language: "text", code: `on push to main:
  test -> eval gate (Day 154) -> build image -> push
  -> deploy canary (small %) -> watch SLOs/errors -> promote or ROLLBACK
migrations: run as an ordered step; keep backward-compatible`, explanation: "Automated, gated pipeline with a canary and one-click rollback — safe, repeatable deploys." },
    ],
    resources: [
      res("github", "Reference CI/CD with GitHub Actions."),
      res("docker", "Reference deploying container images.", "reference"),
      res("prismaMigrate", "Reference migrations in deploys.", "reference"),
    ],
    exercises: [
      { title: "CI/CD pipeline + rollback", problem: "Build a pipeline (test → eval gate → build → deploy) with a canary/blue-green release and a rollback path.", requirements: ["Automated test + eval gate", "Build + deploy image", "Canary or blue-green", "Fast rollback"], expectedOutput: "Commits deploy automatically with a safe release and working rollback.", difficulty: "stretch", completionCriteria: ["Gated pipeline", "Rollback works"], hints: ["Gate on tests + eval (Day 154)", "Practise an actual rollback"] },
      { title: "Deploy the assistant", problem: "Deploy the containerised assistant to a real environment and verify it live, then practise a rollback.", requirements: ["Deploy to a real environment", "Verify live", "Run a migration safely", "Perform a rollback"], expectedOutput: "A live deployed assistant with a verified rollback.", difficulty: "hard", completionCriteria: ["Deployed + verified live", "Rollback verified"], hints: ["Backward-compatible migration", "Confirm env config/secrets (Days 159/161)"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why are fast rollbacks as important as deploys?", answer: "Because some bad changes only reveal themselves in production despite gates; a fast rollback bounds the damage by quickly returning to the last good version while you investigate. Deploys being reversible is what makes shipping frequently safe rather than risky." },
      { type: "technical", prompt: "How do canary and blue-green releases limit blast radius?", answer: "Canary shifts a small percentage of traffic to the new version first and watches SLOs/errors before promoting, so a bad release affects few users. Blue-green runs two full environments and switches traffic between them, enabling an instant switch back. Both contain and quickly reverse a bad deploy." },
      { type: "scenario", prompt: "A deploy includes a schema change. How do you avoid breaking requests mid-rollout?", answer: "Use a backward-compatible migration so old and new code both work against the schema during the rollout (e.g. add columns before using them, don't drop in the same deploy), and run the migration as an explicit ordered step — so the DB and code are never incompatible, and rollback stays possible." },
    ],
    deliverable: { type: "feature", title: "CI/CD pipeline + live deploy", description: "An automated pipeline (test, eval gate, build, deploy) with a canary/blue-green release and working rollback, deploying the containerised assistant to a real environment with safe migrations." },
    completion: ["A CI/CD pipeline deploys with a test + eval gate.", "A canary/blue-green release and fast rollback work.", "The assistant is deployed live with safe migrations.", ...baseCompletion],
  }),

  day({
    day: 163,
    topic: "Scaling, Statelessness & Performance",
    summary: "Make the service scale horizontally and stay responsive under load.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 115 concurrency", "Day 161 config"],
    dependsOn: [115, 161],
    objectives: [
      "Keep processes stateless so you can scale horizontally.",
      "Use queues for heavy/async work (webhooks, bulk, long agent runs).",
      "Apply concurrency limits and backpressure.",
      "Load-test and find the scaling bottleneck.",
    ],
    theory: [
      { kind: "concept", heading: "Scaling an AI service", body: "Horizontal scaling (more instances) requires statelessness — shared state lives in backing services (DB/cache), so any instance can handle any request. Heavy or slow work (webhook processing, bulk syncs, long agent runs) goes to queues/workers so request handlers stay fast. Concurrency limits and backpressure (Day 115) protect downstreams (LLM/Shopify rate limits) under load. Load testing reveals the real bottleneck." },
      { kind: "mistakes", heading: "Scaling mistakes", body: "Stateful instances (can't scale/replace), doing slow work in the request path, unbounded concurrency to rate-limited dependencies, and scaling without load-testing (adding instances won't fix a DB/rate-limit bottleneck)." },
    ],
    examples: [
      { title: "Scaling shape (sketch)", language: "text", code: `stateless instances behind a load balancer (state in DB/cache)
heavy/async work -> queue -> workers (webhooks, bulk, long agent runs)
concurrency limits + backpressure to LLM/Shopify (respect rate limits)
load test -> find the bottleneck (often a dependency, not CPU)`, explanation: "Statelessness + queues + bounded concurrency let the service scale out while respecting downstream limits." },
    ],
    resources: [
      res("twelveFactor", "Reference statelessness/concurrency factors."),
      res("redis", "Reference shared state / queues.", "reference"),
      res("node", "Reference load/perf characteristics.", "reference"),
    ],
    exercises: [
      { title: "Make it scalable", problem: "Ensure statelessness, move heavy work to a queue/worker, and apply concurrency limits/backpressure to downstreams.", requirements: ["No in-process state", "Queue for heavy/async work", "Concurrency limits to LLM/Shopify", "Backpressure under load"], expectedOutput: "A stateless, queue-backed service that respects downstream limits under load.", difficulty: "stretch", completionCriteria: ["Stateless + horizontally scalable", "Bounded concurrency"], hints: ["Move webhooks/bulk/long runs to workers", "Reuse Day 115 limits"] },
      { title: "Load test", problem: "Load-test the service and identify the scaling bottleneck, then address it.", requirements: ["Run a load test", "Measure latency/throughput under load", "Identify the bottleneck", "Address or document it"], expectedOutput: "A load test revealing (and ideally relieving) the bottleneck.", difficulty: "medium", completionCriteria: ["Bottleneck identified", "Addressed/documented"], hints: ["Often the LLM/Shopify rate limit or DB", "More instances won't fix a shared bottleneck"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is statelessness a prerequisite for horizontal scaling?", answer: "If instances hold request/session state in memory, requests must stick to a specific instance and that state is lost on restart/replacement. Keeping state in shared backing services lets any instance serve any request, so you can freely add, remove, or replace instances — the basis of horizontal scaling." },
      { type: "technical", prompt: "Why route webhook processing, bulk syncs, and long agent runs through a queue?", answer: "So request handlers stay fast and responsive (ack quickly, Day 126) while heavy/slow work runs on background workers you can scale independently, retry, and rate-limit. It decouples latency-sensitive request handling from throughput-oriented processing, improving both reliability and scalability." },
      { type: "scenario", prompt: "You add more instances but throughput barely improves and Shopify throttling rises. What's happening?", answer: "The bottleneck is a shared downstream (Shopify's rate limit), not your instances — adding instances just increases pressure on it. You need concurrency limits/backpressure and cost-aware pacing to that dependency (and caching/bulk), not more instances. Load-testing would have revealed this." },
    ],
    deliverable: { type: "feature", title: "Scalable, load-tested service", description: "A stateless service with heavy work on queues/workers, concurrency limits and backpressure to rate-limited downstreams, and a load test identifying (and relieving) the bottleneck." },
    completion: ["Processes are stateless and horizontally scalable.", "Heavy/async work runs on queues with bounded concurrency.", "A load test identified and addressed the bottleneck.", ...baseCompletion],
  }),

  day({
    day: 164,
    topic: "Data, Migrations & Backups in Production",
    summary: "Evolve and protect production data safely — migrations, backups, and recovery.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 162 deploys", "Prisma basics"],
    dependsOn: [162],
    objectives: [
      "Run Prisma migrations safely in production (backward-compatible, reversible).",
      "Back up production data and test restores.",
      "Plan for data recovery and retention.",
      "Handle data growth (indexes, pruning) sensibly.",
    ],
    theory: [
      { kind: "concept", heading: "Production data discipline", body: "Production data must evolve without downtime or loss: use versioned, backward-compatible migrations (Prisma Migrate) deployed as ordered steps (Day 162), with a rollback plan. Back up regularly and — critically — test restores (an untested backup may not work). Define retention (how long you keep data, especially PII) and manage growth with indexes and pruning so the DB stays performant." },
      { kind: "mistakes", heading: "Data mistakes", body: "Destructive migrations in one step (break old code / unrecoverable), never testing restores, no retention policy (PII kept forever), and ignoring growth until queries slow down." },
    ],
    examples: [
      { title: "Safe migration pattern (sketch)", language: "text", code: `expand/contract: 1) add new column (nullable)  2) backfill + deploy code using it
3) later deploy: stop using old column  4) later: drop old column
backups: scheduled + RESTORE TESTED; retention policy incl. PII; indexes for hot queries`, explanation: "Expand/contract migrations stay backward-compatible and reversible; backups are only real once a restore is tested." },
    ],
    resources: [
      res("prismaMigrate", "Read migrations and deployment."),
      res("sqlite", "Reference backup/restore basics.", "reference"),
      res("owaspCheat", "PII retention/protection.", "reference"),
    ],
    exercises: [
      { title: "Safe migrations", problem: "Perform a schema change using an expand/contract (backward-compatible) migration with a rollback plan.", requirements: ["Backward-compatible steps", "Deployed as ordered steps", "Rollback plan", "No break to running code"], expectedOutput: "A schema change applied safely without breaking old/new code.", difficulty: "medium", completionCriteria: ["Backward-compatible", "Rollback planned"], hints: ["Add before you remove", "Backfill as a separate step"] },
      { title: "Backup + tested restore", problem: "Set up backups and actually restore to a fresh instance to prove recoverability, and write a retention policy.", requirements: ["Scheduled backup", "Test an actual restore", "Retention policy (incl. PII)", "Note indexes/pruning for growth"], expectedOutput: "A tested-restorable backup plus a retention policy.", difficulty: "medium", completionCriteria: ["Restore tested", "Retention defined"], hints: ["An untested backup isn't a backup", "Set PII retention explicitly"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why use expand/contract (backward-compatible) migrations in production?", answer: "So old and new code can both work against the database during a rollout, and so you can roll back safely. Adding before removing and backfilling as separate steps avoids the window where a single destructive migration would break running code or make recovery impossible." },
      { type: "technical", prompt: "Why must you test restores, not just take backups?", answer: "A backup you've never restored may be incomplete, corrupt, or unrestorable — you only know it works by actually restoring it. Testing restores (ideally to a fresh instance) verifies real recoverability, which is the entire point of a backup, before you need it in an emergency." },
      { type: "scenario", prompt: "You need to drop a column that current code still reads. How do you do it safely?", answer: "Don't drop it in one step. First deploy code that stops reading the column, verify in production, then in a later migration drop it. This expand/contract sequence ensures no running code references a column that no longer exists, keeping the change safe and reversible." },
    ],
    deliverable: { type: "feature", title: "Production data management", description: "A backward-compatible (expand/contract) migration with a rollback plan, scheduled backups with a tested restore, a data-retention policy including PII, and indexes/pruning for growth." },
    completion: ["Migrations are backward-compatible, ordered, and reversible.", "Backups exist and a restore has been tested.", "A retention policy (incl. PII) and growth plan are defined.", ...baseCompletion],
  }),

  day({
    day: 165,
    topic: "Revision & Integration: Production Readiness Audit",
    summary: "Consolidate Phase 6 so far — a full production-readiness audit before the capstone build.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Days 151–164"],
    isRevisionDay: true,
    dependsOn: [159, 162, 163],
    objectives: [
      "Audit the service across observability, reliability, deploy, security, cost, and data.",
      "Fix the highest-priority production gaps.",
      "Confirm the deployed assistant meets the readiness checklist.",
      "Document the production architecture and runbook.",
    ],
    theory: [
      { kind: "concept", heading: "Consolidating production readiness", body: "You've added observability, reliability, deployment, scaling, security, cost control, and data discipline. Today you verify the whole picture against the Day 151 readiness checklist: the deployed assistant is observable, reliable, deployable with rollback, secure, cost-controlled, and recoverable — and documented with an architecture doc and runbook. This readies the Day 180 capstone." },
      { kind: "mistakes", heading: "Readiness debt", body: "Any unobserved failure path, missing rollback, unmanaged secret, uncontrolled cost, or untested restore. These are exactly what fails a real production launch." },
    ],
    examples: [
      { title: "Readiness audit (excerpt)", language: "text", code: `[ ] Observability: logs+metrics+traces incl. AI + Shopify; dashboards + alerts
[ ] Reliability: timeouts/retries/breaker/degradation; fault-injection passed
[ ] Deploy: CI/CD + eval gate + canary + ROLLBACK verified live
[ ] Security: secrets managed, least privilege, AI surface verified
[ ] Cost: tracked + budgeted; Data: migrations safe, restore tested
[ ] Docs: architecture + runbook`, explanation: "The Day 151 checklist, now verifiable against the actual deployed system." },
    ],
    resources: [
      res("twelveFactor", "Re-check the principles.", "reference"),
      res("otel", "Re-verify observability coverage.", "reference"),
      res("owaspTop10", "Final production security pass.", "reference"),
    ],
    exercises: [
      { title: "Production-readiness audit + fixes", problem: "Audit the deployed assistant against the readiness checklist and fix the top gaps.", requirements: ["Full checklist audit", "Prioritise + fix top gaps", "Re-verify live", "Keep tests/eval green"], expectedOutput: "A production-ready deployed assistant with top gaps closed.", difficulty: "hard", completionCriteria: ["Checklist mostly green", "Top gaps fixed + verified"], hints: ["Verify rollback + restore actually work", "Check every failure path is observed"] },
      { title: "Architecture doc + runbook", problem: "Write the production architecture doc and an operational runbook for the service.", requirements: ["Architecture diagram + components", "Runbook: deploy, rollback, common incidents", "Links to dashboards/alerts"], expectedOutput: "An architecture doc and runbook for the deployed service.", difficulty: "medium", completionCriteria: ["Architecture documented", "Runbook usable"], hints: ["Include the deploy/rollback procedure", "Reuse the Day 157 runbook entries"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What does a complete production-readiness audit confirm?", answer: "That the deployed system is observable (every failure path visible), reliable (degrades safely under failure), deployable with verified rollback, secure (secrets managed, least privilege, AI surface verified), cost-controlled, and recoverable (tested restore) — and documented with an architecture doc and runbook, so others can operate it." },
      { type: "technical", prompt: "Which two 'can you actually do it?' checks are most often skipped yet most critical?", answer: "Verifying that rollback actually works (not just that a pipeline exists) and that a backup can actually be restored (tested restore). Both are assumed until an incident proves otherwise; a readiness audit must exercise them for real, since they're the last line of defence." },
      { type: "scenario", prompt: "The audit finds a failure path with no logs, metrics, or trace. Why fix it before the capstone?", answer: "An unobserved failure path is invisible in production — when it fails you can't detect, diagnose, or alert on it. Since observability of all failure paths is core to readiness, you instrument it before the capstone so the final system is fully debuggable in production." },
    ],
    deliverable: { type: "documentation", title: "Production-readiness audit, fixes & architecture/runbook", description: "A completed readiness audit against the Day 151 checklist with top gaps fixed and re-verified live, plus a production architecture doc and an operational runbook." },
    completion: ["The deployed assistant passes the readiness checklist (top gaps fixed).", "Rollback and restore are verified for real.", "An architecture doc and runbook exist.", ...baseCompletion],
  }),

  day({
    day: 166,
    topic: "Capstone Scope: Production-Ready Shopify AI Agent",
    summary: "Define the Day 180 capstone and its acceptance criteria across product, platform, and operations.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 165 readiness"],
    dependsOn: [165],
    objectives: [
      "Translate the Day 180 rubric into end-to-end acceptance criteria.",
      "Span AI quality, real Shopify integration, and production operations.",
      "Encode criteria as automated checks plus live verification.",
      "Plan the capstone build and demo.",
    ],
    theory: [
      { kind: "concept", heading: "A production capstone, not a demo", body: "The Day 180 milestone is a production-ready Shopify AI agent: the Phase 5 assistant (real Shopify APIs, grounded, guardrailed, approved) now deployed with full observability, reliability, CI/CD, security, and cost control — and presented as a portfolio project. Acceptance must therefore span three dimensions: AI quality (Phase 3/5), real integration (Phase 5), and production operations (Phase 6), each with concrete, verifiable criteria." },
      { kind: "mistakes", heading: "Scoping mistakes", body: "Criteria covering only AI quality (ignoring ops), unmeasurable 'production-ready' claims, no live verification of deploy/rollback/observability, and scope so large it can't be finished well." },
    ],
    examples: [
      { title: "Three-dimension acceptance (excerpt)", language: "text", code: `AI quality:  grounded/discovery/order tasks at target; eval gate green
integration: real Shopify (OAuth, APIs, webhooks); guarded action + approval live; isolation
operations:  deployed w/ observability (incl. AI), reliability (degradation), CI/CD + rollback, secrets, cost tracked`, explanation: "Acceptance spans quality, integration, and operations — the definition of 'production-ready' made testable." },
    ],
    resources: [
      res("twelveFactor", "Reference operational criteria.", "reference"),
      res("shopifyApps", "Reference integration/readiness criteria.", "reference"),
      res("github", "Encode criteria as CI checks.", "reference"),
    ],
    exercises: [
      { title: "Capstone acceptance criteria", problem: "Write end-to-end acceptance criteria spanning AI quality, real integration, and production operations, mapped to the rubric.", requirements: ["Criteria across all three dimensions", "Each measurable/verifiable", "Rubric-mapped", "Includes live-verification items"], expectedOutput: "Testable, rubric-mapped criteria defining 'production-ready'.", difficulty: "medium", completionCriteria: ["All three dimensions", "Verifiable"], hints: ["Reuse Day 141 integration criteria", "Add ops: deploy/rollback/observability"] },
      { title: "Build + demo plan", problem: "Plan the capstone build (what's left to production-harden) and a demo covering all three dimensions.", requirements: ["Gap-based build plan", "Demo across quality/integration/ops", "Scope frozen to achievable"], expectedOutput: "A realistic build plan and a three-dimension demo plan.", difficulty: "medium", completionCriteria: ["Plan realistic", "Demo covers all dimensions"], hints: ["Base the plan on the Day 165 audit gaps", "Demo a live deploy/rollback or observability view"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What three dimensions must the capstone's acceptance criteria span, and why?", answer: "AI quality (grounded, accurate behaviour), real Shopify integration (genuine APIs, guardrails, approval, isolation), and production operations (observability, reliability, CI/CD + rollback, security, cost). 'Production-ready' means all three — an app that's high-quality and integrated but unobservable or undeployable isn't production-ready." },
      { type: "technical", prompt: "Why must some criteria require live verification rather than only automated checks?", answer: "Operational properties like a working deploy, rollback, live observability, and real Shopify connectivity can't be fully proven by unit/eval tests — they must be exercised against the running system. Automated checks (tests, eval gate) cover quality/logic; live verification proves the production operations actually work." },
      { type: "scenario", prompt: "Your draft criteria are all about answer quality. What's the risk for this milestone?", answer: "You'd declare 'production-ready' without proving it runs reliably in production. The milestone specifically requires operational readiness, so you must add integration and operations criteria (deploy/rollback, observability, reliability, security, cost) — otherwise a quality-only pass misses the point of the capstone." },
    ],
    deliverable: { type: "documentation", title: "Capstone scope, criteria & plan", description: "End-to-end acceptance criteria spanning AI quality, real Shopify integration, and production operations, mapped to the Day 180 rubric and encoded as automated checks plus live verification, with a build and three-dimension demo plan." },
    completion: ["Criteria span AI quality, integration, and operations.", "Criteria are measurable and include live verification.", "A realistic build and demo plan exist.", ...baseCompletion],
  }),

  day({
    day: 167,
    topic: "Portfolio Engineering: README, Architecture & Diagrams",
    summary: "Document the project so others instantly grasp what it is, how it works, and why it's impressive.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 165 architecture doc"],
    dependsOn: [165],
    objectives: [
      "Write a portfolio-grade README (what, why, how, run, demo).",
      "Produce clear architecture diagrams.",
      "Highlight the hard engineering and decisions.",
      "Make the repo approachable to reviewers and hiring managers.",
    ],
    theory: [
      { kind: "concept", heading: "Docs are part of the product", body: "For a portfolio project, documentation is how reviewers (often hiring managers skimming quickly) understand your work. A strong README leads with what it is and a demo, then architecture, key decisions, how to run it, and results (eval/quality numbers). Clear diagrams communicate the system faster than prose. The goal: a reviewer grasps the scope and sophistication in minutes." },
      { kind: "mistakes", heading: "Portfolio-doc mistakes", body: "A README that's only setup steps (no what/why), no diagram, hiding the hard parts, and no demo/results — leaving reviewers unsure what you actually built." },
    ],
    examples: [
      { title: "Portfolio README outline", language: "text", code: `# <Project>: a production Shopify AI agent
Demo (gif/link) · one-line what & why
## Highlights: real Shopify APIs, RAG grounding, guardrails+approval, observability, CI/CD
## Architecture (diagram) ## Key decisions & trade-offs
## Results: eval/quality numbers, SLOs ## Running it ## What I'd do next`, explanation: "Leads with demo and highlights, foregrounds architecture/decisions/results — built for a fast-skimming reviewer." },
    ],
    resources: [
      res("github", "Reference READMEs/repo presentation.", "reference"),
      res("twelveFactor", "Reference run/config docs.", "reference"),
      res("shopifyApps", "Reference describing the integration.", "reference"),
    ],
    exercises: [
      { title: "Portfolio README + diagram", problem: "Write a portfolio-grade README with a clear architecture diagram and highlighted decisions/results.", requirements: ["What/why + demo up top", "Architecture diagram", "Key decisions + trade-offs", "Results (eval/SLOs) + run steps"], expectedOutput: "A README a reviewer can grasp in minutes, with a diagram.", difficulty: "medium", completionCriteria: ["Leads with what/demo", "Diagram + decisions + results"], hints: ["Put a demo gif/link first", "Show eval numbers and SLOs"] },
      { title: "Reviewer skim test", problem: "Have someone (or simulate) skim the repo for 2 minutes and confirm they grasp scope/sophistication; fix gaps.", requirements: ["2-minute skim", "Capture what they understood/missed", "Fix the gaps"], expectedOutput: "A repo that communicates its value in a 2-minute skim.", difficulty: "easy", completionCriteria: ["Value clear in a skim", "Gaps fixed"], hints: ["If the hard parts aren't obvious, surface them", "Lead with impact"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is documentation part of a portfolio project's value, not an afterthought?", answer: "Reviewers and hiring managers judge the project largely by how quickly they understand it; if the README doesn't convey what it is, how it works, and why it's impressive, strong engineering goes unnoticed. Good docs and diagrams are how your work communicates its scope and sophistication." },
      { type: "technical", prompt: "What should a portfolio README lead with and include?", answer: "Lead with what it is and a demo (gif/link), then highlights, an architecture diagram, key decisions/trade-offs, results (eval/quality numbers, SLOs), how to run it, and next steps — structured so a fast-skimming reviewer grasps the scope and the hard engineering in minutes." },
      { type: "scenario", prompt: "A reviewer skims your repo and only sees setup instructions. What's the problem and fix?", answer: "The README buries or omits what the project is, why it's impressive, and its results — so the reviewer can't see the value. Fix it by leading with a demo and highlights, adding an architecture diagram and key decisions, and showing eval/SLO results before the setup steps." },
    ],
    deliverable: { type: "documentation", title: "Portfolio README + architecture diagrams", description: "A portfolio-grade README leading with demo/highlights and covering architecture (with diagrams), key decisions, results, and run steps — validated by a 2-minute reviewer skim." },
    completion: ["A portfolio README leads with what/demo and shows results.", "Clear architecture diagrams communicate the system.", "The repo's value is graspable in a short skim.", ...baseCompletion],
  }),

  day({
    day: 168,
    topic: "Portfolio Engineering: Demo, Write-ups & Case Studies",
    summary: "Create the demo and narrative assets that make the project compelling to others.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 167 README"],
    dependsOn: [167, 144],
    objectives: [
      "Record a crisp demo of the key flows.",
      "Write a technical case study (problem, approach, hard parts, results).",
      "Prepare talking points connecting engineering to impact.",
      "Tailor assets for the three career tracks.",
    ],
    theory: [
      { kind: "concept", heading: "Show, then tell", body: "A demo (short recording or live) is the most persuasive asset — it shows the system working: install, discovery, a grounded answer, a guarded action with approval. A written case study then explains the interesting engineering: the problem, your approach, the hard parts (isolation, guardrails, observability), and measurable results. Together they let someone grasp and trust the work without reading all the code." },
      { kind: "applications", heading: "Tailoring for tracks", body: "Reuse the Day 144 framings: emphasise application engineering, agent engineering, or Shopify+AI depending on the audience, while the same demo/case study backs all three. A focused narrative per role beats one generic pitch." },
    ],
    examples: [
      { title: "Case study structure", language: "text", code: `Problem (merchant pain) -> Approach (architecture + key decisions)
Hard parts (shop isolation, guardrails+approval, observability, cost)
Results (eval/quality numbers, SLOs, cost) -> What's next`, explanation: "A case study that foregrounds the hard engineering and measurable results, not just features." },
    ],
    resources: [
      res("github", "Reference linking demo/case study from the repo.", "reference"),
      res("ragSurvey", "Reference presenting eval results.", "reference"),
      res("shopifyApps", "Reference the integration story.", "reference"),
    ],
    exercises: [
      { title: "Demo + case study", problem: "Record a crisp demo of the key flows and write a technical case study with results.", requirements: ["Short demo of key flows", "Case study: problem→approach→hard parts→results", "Measurable results included", "Linked from the README"], expectedOutput: "A demo and case study that make the project compelling.", difficulty: "medium", completionCriteria: ["Demo crisp", "Case study shows hard parts + results"], hints: ["Demo the guarded action + approval", "Lead the case study with the problem"] },
      { title: "Track-tailored talking points", problem: "Write talking points for each career track connecting the engineering to impact.", requirements: ["3 track-tailored sets", "Engineering → impact", "Concise + concrete"], expectedOutput: "Role-tailored talking points backed by the same demo/case study.", difficulty: "easy", completionCriteria: ["Role fit", "Impact clear"], hints: ["Reuse Day 144 framings", "Tie each point to a result"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is a demo often the most persuasive portfolio asset?", answer: "It shows the system actually working end-to-end — install, discovery, a grounded answer, a guarded approved action — which is far more convincing than claims or code. Seeing it work builds trust quickly and lets viewers grasp the scope without reading the codebase." },
      { type: "technical", prompt: "What should a technical case study foreground?", answer: "The interesting engineering and measurable results: the problem/pain, your architecture and key decisions, the genuinely hard parts (shop isolation, guardrails + approval, observability, cost control), and quantified outcomes (eval/quality numbers, SLOs, cost) — not just a feature list." },
      { type: "scenario", prompt: "You have one demo but three target roles. How do you present it?", answer: "Keep the single demo and case study, but tailor the framing/talking points per role (AI app, AI agent, Shopify+AI) as in Day 144 — emphasising the facet each audience cares about. A focused per-role narrative over the same evidence beats one generic pitch." },
    ],
    deliverable: { type: "documentation", title: "Demo, case study & talking points", description: "A recorded demo of the key flows, a technical case study (problem→approach→hard parts→results with metrics), and track-tailored talking points, all linked from the README." },
    completion: ["A crisp demo shows the key flows working.", "A case study foregrounds the hard engineering and results.", "Track-tailored talking points connect engineering to impact.", ...baseCompletion],
  }),

  day({
    day: 169,
    topic: "Resume & Project Framing for AI Roles",
    summary: "Translate the program's work into a resume and project framing that lands interviews.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 168 case study"],
    dependsOn: [168],
    objectives: [
      "Write impact-focused resume bullets from the capstone and program.",
      "Quantify results (quality, reliability, cost, scope).",
      "Frame projects for AI app, AI agent, and Shopify+AI roles.",
      "Align the resume with the portfolio assets.",
    ],
    theory: [
      { kind: "concept", heading: "Impact and evidence", body: "Resume bullets should state impact with evidence, not list technologies: 'Built a production Shopify AI agent (RAG grounding, tool-use, merchant approval) achieving X% grounded-answer rate and p95 < 2s, deployed via CI/CD with rollback' beats 'Used TypeScript, Prisma, LLMs'. Quantify where you can (quality metrics, SLOs, cost), and make the resume point to the portfolio (repo, demo, case study) so claims are verifiable." },
      { kind: "mistakes", heading: "Resume mistakes", body: "Tech-list bullets with no impact, unquantified claims, the same framing for every role, and a resume that doesn't link to the demonstrable portfolio." },
    ],
    examples: [
      { title: "Impact bullet (sketch)", language: "text", code: `Built a production-ready Shopify AI agent: real Admin APIs, RAG grounding,
guardrailed tool-use with merchant approval, full observability (traces/SLOs),
CI/CD with eval gate + rollback. Results: <grounded-answer rate>, p95 <2s, <cost/req>.`, explanation: "States what, how (hard parts), and quantified results — with the portfolio to back it." },
    ],
    resources: [
      res("github", "Link the portfolio from the resume.", "reference"),
      res("shopifyApps", "Reference the integration credential.", "reference"),
      res("ragSurvey", "Reference quantifying quality.", "reference"),
    ],
    exercises: [
      { title: "Impact-focused resume bullets", problem: "Write resume bullets for the capstone and program that lead with impact and quantify results.", requirements: ["Impact-first bullets", "Quantified results", "Hard parts surfaced", "Links to portfolio"], expectedOutput: "Resume bullets that convey impact with verifiable evidence.", difficulty: "medium", completionCriteria: ["Impact + metrics", "Portfolio-linked"], hints: ["Lead with the outcome", "Quantify quality/SLOs/cost"] },
      { title: "Per-role framing", problem: "Produce a project-framing variant for each of the three target roles.", requirements: ["3 role variants", "Emphasis per role", "Consistent evidence"], expectedOutput: "Role-tailored project framing backed by the same project.", difficulty: "easy", completionCriteria: ["Role fit", "Evidence consistent"], hints: ["Reuse Day 144/168 framings", "Shift emphasis, not facts"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why do impact-and-evidence bullets beat technology-list bullets?", answer: "A tech list shows exposure but not capability or results; an impact bullet shows what you achieved and how (with quantified outcomes and the hard engineering), which is what hiring managers actually evaluate. Linking to a demonstrable portfolio makes the claims verifiable and credible." },
      { type: "technical", prompt: "What metrics could quantify this project on a resume?", answer: "Grounded-answer/eval quality rate, latency SLOs (e.g. p95 < 2s), reliability (uptime/error budget), cost per request, and scope (real Shopify API integration, number of tools/flows). These turn vague 'production-ready' claims into concrete, credible evidence." },
      { type: "scenario", prompt: "You're applying to an AI agent role and a Shopify+AI role with the same project. How does the framing differ?", answer: "Same facts, different emphasis: for the agent role, foreground the agent loop, tool-use, guardrails/approval, memory/state, and evaluation; for Shopify+AI, foreground the real Admin API integration, webhooks, merchant approval, and commerce value. Both link to the same portfolio evidence." },
    ],
    deliverable: { type: "documentation", title: "Resume bullets + per-role framing", description: "Impact-focused, quantified resume bullets from the capstone and program, three role-tailored project-framing variants, all linked to the portfolio." },
    completion: ["Resume bullets lead with impact and quantified results.", "Framing variants exist for the three target roles.", "The resume links to the demonstrable portfolio.", ...baseCompletion],
  }),

  day({
    day: 170,
    topic: "Interview Prep: AI/LLM System Design",
    summary: "Practice designing AI systems under interview conditions, using your own project as grounding.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 120 platform", "Day 165 readiness"],
    dependsOn: [165, 120],
    objectives: [
      "Structure an AI system-design answer (requirements → architecture → trade-offs).",
      "Reason about RAG, agents, evaluation, reliability, and cost in design.",
      "Use your capstone as concrete grounding for answers.",
      "Handle follow-ups on scale, failure, and safety.",
    ],
    theory: [
      { kind: "concept", heading: "AI system design", body: "AI system-design interviews ask you to design something like 'an AI customer-support assistant'. Structure the answer: clarify requirements/constraints, sketch the architecture (retrieval, agent/tools, data, APIs), then discuss trade-offs (grounding vs latency, model choice vs cost, autonomy vs safety) and operations (evaluation, reliability, observability, cost). Your capstone gives you real, concrete examples for every one of these." },
      { kind: "mistakes", heading: "System-design mistakes", body: "Jumping to a solution without clarifying requirements, ignoring evaluation/observability/cost (treating it as a toy), no trade-off discussion, and hand-waving failure/safety." },
    ],
    examples: [
      { title: "Answer structure (sketch)", language: "text", code: `1 clarify: users, scale, latency/cost budget, safety needs
2 architecture: ingestion/RAG, agent+tools, data, external APIs, approval
3 trade-offs: grounding vs latency, model vs cost, autonomy vs safety
4 operations: eval (offline+online), reliability/degradation, observability, cost
(ground each in what you built in the capstone)`, explanation: "A repeatable structure that covers design AND operations — grounded in your real project." },
    ],
    resources: [
      res("ragSurvey", "Reference RAG design trade-offs.", "reference"),
      res("langgraph", "Reference agent design.", "reference"),
      res("anthropic", "Reference model/cost considerations.", "reference"),
    ],
    exercises: [
      { title: "System-design drill", problem: "Do a timed AI system-design answer for a prompt (e.g. 'design an AI support assistant') using the structure, grounded in your capstone.", requirements: ["Clarify requirements first", "Architecture + trade-offs", "Evaluation + reliability + cost", "Ground in your project"], expectedOutput: "A structured, operations-aware system-design answer.", difficulty: "hard", completionCriteria: ["Structured", "Covers design + ops"], hints: ["Clarify before designing", "Cite your real decisions"] },
      { title: "Follow-up handling", problem: "Practise follow-ups on scale, a dependency outage, and a safety/injection concern.", requirements: ["Answer ≥3 follow-ups", "Scale, failure, safety", "Grounded + specific"], expectedOutput: "Confident, specific handling of design follow-ups.", difficulty: "medium", completionCriteria: ["Follow-ups handled", "Specific not hand-wavy"], hints: ["Reuse degradation (Day 155) + injection (Day 51)", "Be concrete"] },
    ],
    questions: [
      { type: "conceptual", prompt: "How should you structure an AI system-design answer?", answer: "Clarify requirements and constraints first (users, scale, latency/cost budget, safety), then present an architecture (retrieval/RAG, agent + tools, data, external APIs, approval), then discuss trade-offs and operations (evaluation, reliability/degradation, observability, cost) — rather than jumping straight to a solution." },
      { type: "technical", prompt: "Why must an AI system-design answer cover evaluation, observability, and cost, not just the architecture?", answer: "Because those operational concerns are what make an AI system actually work in production — non-determinism demands evaluation, you can't operate what you can't observe, and token cost scales with usage. Omitting them signals a toy-level understanding; including them shows production maturity." },
      { type: "scenario", prompt: "An interviewer asks how your design handles the LLM provider going down. What's a strong answer?", answer: "Graceful degradation (Day 155): timeouts and bounded retries, a circuit breaker to fail fast, and an honest fallback (never a fabricated answer) — e.g. return a 'try again shortly' message or a reduced non-AI path — plus alerting on the outage. Ground it in what you actually built." },
    ],
    deliverable: { type: "documentation", title: "AI system-design practice", description: "A structured, timed AI system-design answer (requirements → architecture → trade-offs → operations) grounded in the capstone, plus practised handling of scale/failure/safety follow-ups." },
    completion: ["You can structure an AI system-design answer covering design and operations.", "You ground answers in your real capstone decisions.", "You handle scale, failure, and safety follow-ups specifically.", ...baseCompletion],
  }),

  day({
    day: 171,
    topic: "Interview Prep: Agent, RAG & LLM Deep-Dive",
    summary: "Prepare for deep technical questions on the core AI engineering concepts you've built.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Days 60, 90, 120"],
    dependsOn: [170],
    objectives: [
      "Answer deep questions on agent loops, tool use, and control.",
      "Explain RAG end to end (chunking, retrieval, grounding, evaluation).",
      "Discuss LLM fundamentals (tokens, context, limits, prompting).",
      "Connect concepts to concrete choices in your project.",
    ],
    theory: [
      { kind: "concept", heading: "Depth on the fundamentals", body: "Deep-dive interviews probe the concepts behind your project: how an agent loop works and how you control/terminate it; the full RAG pipeline and how you evaluate retrieval and generation; embeddings and vector search; LLM fundamentals (tokenisation, context windows, limitations, prompting). You've built all of these, so prepare to explain both the concept and the specific, defensible choices you made." },
      { kind: "mistakes", heading: "Deep-dive mistakes", body: "Buzzword answers without mechanism, unable to explain your own choices, no mention of evaluation/failure modes, and conflating concepts (e.g. fine-tuning vs RAG)." },
    ],
    examples: [
      { title: "Deep-dive topics (sketch)", language: "text", code: `agent: loop, tool schemas, stopping/guardrails, approval, failure handling
RAG: chunking, embeddings, retrieval (hybrid/rerank), grounding+citations, eval metrics
LLM: tokens, context window, non-determinism, prompting, when NOT to use an LLM
=> for each: concept + the choice YOU made + why`, explanation: "Prepare concept + your concrete decision + the rationale for each core topic." },
    ],
    resources: [
      res("anthropicTools", "Reference agent/tool-use depth.", "reference"),
      res("ragSurvey", "Reference RAG depth + evaluation.", "reference"),
      res("promptEng", "Reference prompting depth.", "reference"),
    ],
    exercises: [
      { title: "Deep-dive Q&A", problem: "Prepare and rehearse answers to deep questions on agents, RAG, and LLM fundamentals, each tied to your project.", requirements: ["≥6 deep questions across the three areas", "Concept + mechanism", "Your choice + rationale", "Mention evaluation/failure modes"], expectedOutput: "Rehearsed, mechanism-level answers grounded in your work.", difficulty: "hard", completionCriteria: ["Mechanism explained", "Own choices defended"], hints: ["Explain how, not just what", "Cite your eval numbers"] },
      { title: "Whiteboard a pipeline", problem: "Explain your RAG (or agent) pipeline end to end as if whiteboarding, including evaluation and failure handling.", requirements: ["End-to-end pipeline", "Evaluation included", "Failure modes", "Clear and concise"], expectedOutput: "A clear end-to-end explanation of a core pipeline.", difficulty: "medium", completionCriteria: ["End-to-end + eval", "Clear"], hints: ["Ingestion → retrieval → grounding → eval", "Name the metrics"] },
    ],
    questions: [
      { type: "technical", prompt: "Explain how an agent loop works and how you control it.", answer: "The model is given tools and a goal; in a loop it decides to call a tool, the system executes it and returns the result, and the model continues until it produces a final answer or a stop condition hits. Control comes from bounded steps/time, tool authorization and guardrails, human approval for high-impact actions, and failure handling — the mechanisms I built in Phases 2/4." },
      { type: "technical", prompt: "Walk through a RAG pipeline and how you evaluate it.", answer: "Ingest and chunk documents, embed and index them; at query time retrieve relevant chunks (hybrid + rerank), ground the model's answer in them with citations, and refuse when evidence is absent. Evaluate retrieval (recall/precision/MRR) and generation (faithfulness/groundedness, answer quality) separately with an eval set — as done in Phase 3." },
      { type: "scenario", prompt: "An interviewer asks: 'Why RAG instead of fine-tuning for your product knowledge?'", answer: "RAG grounds answers in current, store-specific data with citations and is cheap to update (re-ingest on change), whereas fine-tuning bakes in knowledge that goes stale, is costly to retrain, and doesn't cite sources or easily support per-shop data. For frequently-changing, attributable commerce data, RAG is the right tool." },
    ],
    deliverable: { type: "documentation", title: "Agent/RAG/LLM deep-dive prep", description: "Rehearsed, mechanism-level answers across agent loops, the RAG pipeline (with evaluation), and LLM fundamentals, each grounded in concrete, defensible project decisions." },
    completion: ["You explain agents, RAG, and LLM fundamentals at mechanism level.", "You defend your own concrete choices with rationale.", "You include evaluation and failure modes in answers.", ...baseCompletion],
  }),

  day({
    day: 172,
    topic: "Interview Prep: Coding & Debugging",
    summary: "Sharpen practical coding and debugging under interview conditions, in your real stack.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 18 testing", "Day 171 deep-dive"],
    dependsOn: [171, 18],
    objectives: [
      "Practice implementing AI-engineering-relevant coding tasks (tool, retrieval, API handler).",
      "Debug systematically under time pressure.",
      "Write clean, tested TypeScript live.",
      "Communicate your reasoning while coding.",
    ],
    theory: [
      { kind: "concept", heading: "Practical coding for AI roles", body: "AI-engineering coding interviews lean practical: implement a tool with validation, a retrieval/ranking function, an API handler with error handling, or a small agent step — often in your real language. They assess clean code, testing, error handling, and especially how you reason and debug out loud. Practice in TypeScript on tasks resembling what you've actually built." },
      { kind: "mistakes", heading: "Coding-interview mistakes", body: "Silent coding (not explaining), skipping edge cases/validation, no tests, and unsystematic debugging (random changes instead of forming and testing hypotheses)." },
    ],
    examples: [
      { title: "Systematic debugging (sketch)", language: "text", code: `reproduce -> observe (logs/trace) -> hypothesis -> test smallest change
-> confirm/refute -> repeat; narrow scope each step; verify the fix + add a test`, explanation: "A disciplined debugging loop — hypothesis-driven, not random — that you narrate aloud." },
    ],
    resources: [
      res("ts", "Reference clean TypeScript.", "reference"),
      res("vitest", "Reference writing tests live.", "reference"),
      res("zod", "Reference input validation.", "reference"),
    ],
    exercises: [
      { title: "Timed coding tasks", problem: "Implement 2-3 AI-relevant tasks (e.g. a validated tool, a ranking function, an API handler) under time pressure with tests.", requirements: ["Clean, typed code", "Input validation + error handling", "Tests", "Explain reasoning aloud"], expectedOutput: "Working, tested implementations completed under time pressure.", difficulty: "hard", completionCriteria: ["Clean + tested", "Edge cases handled"], hints: ["Validate inputs (Zod)", "Narrate your reasoning"] },
      { title: "Debugging drill", problem: "Take a seeded bug in your project and debug it systematically, narrating hypotheses.", requirements: ["Reproduce first", "Hypothesis-driven", "Use logs/traces", "Fix + add a regression test"], expectedOutput: "A bug diagnosed and fixed systematically with a regression test.", difficulty: "medium", completionCriteria: ["Systematic", "Regression test added"], hints: ["Reproduce before changing anything", "Use your observability (Day 152)"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What do AI-engineering coding interviews mainly assess?", answer: "Practical competence: clean, typed code with input validation and error handling, tests, and — especially — how you reason and debug out loud. Tasks resemble real work (a validated tool, a retrieval/ranking function, an API handler), so they assess engineering judgment more than exotic algorithms." },
      { type: "technical", prompt: "Describe a systematic debugging approach.", answer: "Reproduce the bug reliably, observe with logs/traces, form a hypothesis about the cause, make the smallest change to test it, confirm or refute, and repeat — narrowing scope each step — then verify the fix and add a regression test. It's hypothesis-driven, not random trial-and-error." },
      { type: "scenario", prompt: "Why narrate your reasoning while coding in an interview?", answer: "Because the interviewer is evaluating your thought process, not just the final code: narrating your approach, trade-offs, edge cases, and debugging hypotheses shows judgment and communication, lets them follow and help you, and demonstrates how you'd work on a team — often as important as reaching the answer." },
    ],
    deliverable: { type: "documentation", title: "Coding & debugging practice log", description: "Completed timed AI-relevant coding tasks (clean, validated, tested) and a systematic debugging drill with a regression test, with reasoning narrated throughout." },
    completion: ["You implement AI-relevant tasks cleanly and tested under time pressure.", "You debug systematically (hypothesis-driven) using observability.", "You narrate your reasoning clearly while coding.", ...baseCompletion],
  }),

  day({
    day: 173,
    topic: "Interview Prep: Behavioral & Project Storytelling",
    summary: "Tell the story of your work and experience in a way that demonstrates judgment and growth.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 168 case study"],
    dependsOn: [168],
    objectives: [
      "Structure behavioral answers (e.g. STAR) with concrete outcomes.",
      "Tell the project story: problem, hard decisions, what you learned.",
      "Discuss trade-offs, mistakes, and growth honestly.",
      "Connect your work to the role and team.",
    ],
    theory: [
      { kind: "concept", heading: "Storytelling that shows judgment", body: "Behavioral interviews assess how you work and think. Use a structure like STAR (Situation, Task, Action, Result) with concrete, quantified outcomes. For your project, be ready to tell the story: the problem, the hardest decisions (e.g. guardrails vs autonomy, cost vs quality), what went wrong and what you learned. Honesty about trade-offs and mistakes signals maturity far more than a flawless-sounding narrative." },
      { kind: "mistakes", heading: "Behavioral mistakes", body: "Vague answers with no outcome, no structure (rambling), claiming no mistakes/trade-offs (unbelievable), and failing to connect the story to the role/team." },
    ],
    examples: [
      { title: "STAR + project story (sketch)", language: "text", code: `STAR: Situation -> Task -> Action (what YOU did) -> Result (quantified)
project: problem -> hardest decision + trade-off -> what broke + fix -> what you learned
tie back: how this maps to the role/team's work`, explanation: "Structured, outcome-focused, and honest about trade-offs — the signals interviewers look for." },
    ],
    resources: [
      res("github", "Reference pointing to the work.", "reference"),
      res("twelveFactor", "Reference engineering-judgment topics.", "reference"),
      res("shopifyApps", "Reference the product/impact story.", "reference"),
    ],
    exercises: [
      { title: "Behavioral answers", problem: "Prepare STAR answers for common prompts (a hard decision, a mistake, a conflict/trade-off) using real program experiences.", requirements: ["≥4 STAR answers", "Concrete + quantified results", "Honest trade-offs/mistakes", "Role connection"], expectedOutput: "Structured, honest behavioral answers with outcomes.", difficulty: "medium", completionCriteria: ["Structured + quantified", "Honest"], hints: ["Use real decisions from the build", "Quantify the result"] },
      { title: "Project story rehearsal", problem: "Rehearse a 3-5 minute project story covering problem, hardest decisions, a mistake, and learnings.", requirements: ["Clear arc", "Hard decisions + trade-offs", "A real mistake + learning", "Concise"], expectedOutput: "A compelling, honest project story.", difficulty: "medium", completionCriteria: ["Clear arc", "Honest + concise"], hints: ["Lead with the problem", "Own a real mistake and its lesson"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why does honesty about trade-offs and mistakes strengthen a behavioral answer?", answer: "It signals maturity and self-awareness — real engineering involves trade-offs and mistakes, so a flawless-sounding story reads as naive or dishonest. Owning a real mistake and what you learned demonstrates growth and judgment, which is exactly what behavioral interviews assess." },
      { type: "technical", prompt: "How does the STAR structure improve behavioral answers?", answer: "It keeps answers focused and complete: Situation and Task set context, Action highlights what you specifically did, and Result gives a concrete, ideally quantified outcome. This prevents rambling and ensures you convey impact and your individual contribution, not just events." },
      { type: "scenario", prompt: "Asked 'tell me about a hard technical decision', what makes a strong answer from this project?", answer: "Pick a real trade-off (e.g. gating high-impact actions behind merchant approval vs more autonomy), explain the situation and competing concerns, what you decided and why, the result, and what you'd reconsider — showing you reason about trade-offs and consequences, grounded in work you actually did." },
    ],
    deliverable: { type: "documentation", title: "Behavioral & project-story prep", description: "A set of structured (STAR) behavioral answers with quantified outcomes and honest trade-offs/mistakes, plus a rehearsed 3-5 minute project story connected to the target role." },
    completion: ["Behavioral answers are structured and outcome-focused.", "The project story covers hard decisions, a real mistake, and learnings.", "Answers connect honestly to the role and team.", ...baseCompletion],
  }),

  day({
    day: 174,
    topic: "Mock Interviews & Feedback",
    summary: "Put it together under realistic conditions and iterate on feedback.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Days 170–173"],
    dependsOn: [170, 172, 173],
    objectives: [
      "Run full mock interviews across system design, deep-dive, coding, and behavioral.",
      "Gather structured feedback and identify weaknesses.",
      "Iterate to close the top gaps.",
      "Build interview-day composure and timing.",
    ],
    theory: [
      { kind: "concept", heading: "Practice under realistic pressure", body: "Preparation only sticks under realistic conditions: run timed mock interviews (ideally with a peer/mentor, or self-recorded) across the four areas you've prepped. Collect structured feedback (clarity, correctness, structure, communication), identify your top 2-3 weaknesses, and iterate. The goal is composure, timing, and clear communication under pressure — not memorised scripts." },
      { kind: "mistakes", heading: "Mock-interview mistakes", body: "Only practising alone in your head, no timing, not acting on feedback, and memorising answers instead of building adaptable reasoning." },
    ],
    examples: [
      { title: "Mock cycle (sketch)", language: "text", code: `mock (timed) -> structured feedback (clarity/correctness/structure/communication)
-> top 2-3 gaps -> targeted practice -> re-mock
rotate: system design | deep-dive | coding | behavioral`, explanation: "Iterative timed mocks with feedback close gaps faster than re-reading notes." },
    ],
    resources: [
      res("ragSurvey", "Reference deep-dive content to be tested.", "reference"),
      res("langgraph", "Reference agent design under questioning.", "reference"),
      res("github", "Reference showing work during mocks.", "reference"),
    ],
    exercises: [
      { title: "Full mock interviews", problem: "Run timed mocks across all four areas, record or get a peer's feedback, and score yourself.", requirements: ["Mocks in all four areas", "Timed + realistic", "Structured feedback", "Self-scored"], expectedOutput: "Completed mocks with structured feedback across areas.", difficulty: "hard", completionCriteria: ["All areas mocked", "Feedback captured"], hints: ["Time-box strictly", "Record if no peer available"] },
      { title: "Iterate on gaps", problem: "Identify your top 2-3 weaknesses from feedback and do targeted practice, then re-mock.", requirements: ["Top gaps identified", "Targeted practice", "Re-mock to confirm improvement"], expectedOutput: "Measurable improvement on the top gaps.", difficulty: "medium", completionCriteria: ["Gaps targeted", "Improvement confirmed"], hints: ["Fix the biggest gap first", "Re-mock to verify"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why are timed mock interviews more effective prep than re-reading notes?", answer: "They build the actual skills interviews test — composure, timing, structuring answers, and communicating under pressure — which reading can't. Mocks also surface weaknesses you can't see from the inside, and the feedback-iterate loop closes those gaps far faster than passive review." },
      { type: "technical", prompt: "What dimensions should mock-interview feedback cover?", answer: "Clarity (was the answer understandable and well-structured), correctness (was it technically right), structure (did you clarify requirements / use a framework), and communication (reasoning narrated, questions handled). Scoring across these pinpoints whether to work on knowledge, structure, or delivery." },
      { type: "scenario", prompt: "Feedback says your answers are correct but rambling and over time. What do you work on?", answer: "Structure and timing, not content: practise clarifying first, using a framework (e.g. the Day 170 design structure / STAR), leading with the key point, and time-boxing sections. Re-mock to confirm the answers become concise and well-paced while staying correct." },
    ],
    deliverable: { type: "documentation", title: "Mock interviews + iteration log", description: "Completed timed mock interviews across system design, deep-dive, coding, and behavioral, with structured feedback, identified top gaps, targeted practice, and a confirming re-mock." },
    completion: ["Full mock interviews were run across all four areas.", "Structured feedback identified top gaps.", "Targeted iteration improved the top gaps (confirmed by re-mock).", ...baseCompletion],
  }),

  day({
    day: 175,
    topic: "Capstone Build I: Production Hardening & Deploy",
    summary: "Bring the Shopify AI agent to a deployed, production-hardened state against the capstone criteria.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 166 scope", "Day 165 audit"],
    dependsOn: [166, 162, 159],
    objectives: [
      "Close the remaining production gaps (reliability, security, cost) from the audit.",
      "Deploy via CI/CD with rollback and verify live.",
      "Pass the operations and integration acceptance criteria.",
      "Commit incrementally against criteria.",
    ],
    theory: [
      { kind: "concept", heading: "Production hardening first", body: "The capstone's defining addition over Day 150 is production operations, so build those first: close the Day 165 audit gaps (reliability, security, cost), deploy via the CI/CD pipeline with verified rollback, and confirm the operations and integration acceptance criteria pass live. A deployed, hardened, observable system is most of the capstone." },
      { kind: "mistakes", heading: "Build mistakes", body: "Leaving deploy/rollback until last, hardening without re-verifying live, and letting the eval gate or quality regress while adding ops." },
    ],
    examples: [
      { title: "Criterion-driven hardening", language: "text", code: `criterion: "rollback works live" -> deploy canary -> force a bad version -> ROLLBACK -> verify
criterion: "all failure paths observed" -> fault-inject -> confirm logs/metrics/traces + alerts
commit each closed gap`, explanation: "Each increment closes an operations/integration criterion and is verified live, then committed." },
    ],
    resources: [
      res("github", "Reference the deploy pipeline.", "reference"),
      res("otel", "Reference verifying observability live.", "reference"),
      res("owaspTop10", "Final security verification.", "reference"),
    ],
    exercises: [
      { title: "Harden + deploy", problem: "Close the audit's top production gaps and deploy via CI/CD with verified rollback until the ops/integration criteria pass live.", requirements: ["Close reliability/security/cost gaps", "Deploy via CI/CD", "Verify rollback live", "Ops + integration criteria pass"], expectedOutput: "A deployed, hardened assistant passing the operations and integration criteria.", difficulty: "stretch", completionCriteria: ["Deployed + hardened", "Rollback verified live", "Criteria pass"], hints: ["Base work on the Day 165 gap list", "Actually perform a rollback"] },
      { title: "Live verification", problem: "Verify observability, reliability (fault injection), security, and cost tracking on the deployed system.", requirements: ["Observability covers failures", "Fault injection → safe degradation", "Security re-verified", "Cost tracked live"], expectedOutput: "Live confirmation of the operational properties.", difficulty: "medium", completionCriteria: ["Ops properties verified live", "Quality not regressed"], hints: ["Fault-inject against the deployed system", "Confirm the eval gate still passes"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why build the production-operations layer before final polish for this capstone?", answer: "Because operations (deploy, rollback, observability, reliability, security, cost) is the capstone's defining addition over the Day 150 assistant and its highest-risk part — a deployed, hardened, observable system is most of 'production-ready'. Verifying it first de-risks the milestone; polish without it would miss the point." },
      { type: "technical", prompt: "What must 'rollback works' actually demonstrate?", answer: "Not just that a pipeline/config exists, but that you can deploy, encounter a bad version, and actually revert to the last good version live — quickly and without data incompatibility. It must be exercised for real against the deployed system, since it's the key safety mechanism." },
      { type: "scenario", prompt: "While adding observability you notice the eval gate now fails. What do you do?", answer: "Stop and fix the quality regression before continuing — a production-hardened system that gives worse answers isn't acceptable. Diagnose what changed (prompt/model/retrieval), restore quality so the eval gate passes, then resume hardening. Operations work must not silently degrade AI quality." },
    ],
    deliverable: { type: "feature", title: "Hardened, deployed Shopify AI agent (build I)", description: "The assistant with audit gaps closed (reliability/security/cost), deployed via CI/CD with verified live rollback, passing the operations and integration acceptance criteria, in incremental commits with quality held." },
    completion: ["Top production gaps (reliability/security/cost) are closed.", "The assistant is deployed via CI/CD with rollback verified live.", "Operations and integration criteria pass live; quality isn't regressed.", ...baseCompletion],
  }),

  day({
    day: 176,
    topic: "Capstone Build II: Observability, Docs & Demo",
    summary: "Complete observability, portfolio documentation, and the full demo, with the complete acceptance run.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 175 deploy"],
    dependsOn: [175, 167, 168],
    objectives: [
      "Complete observability (AI + Shopify + system) with dashboards and alerts.",
      "Finalise the portfolio docs (README, architecture, case study, demo).",
      "Run the full acceptance across all three dimensions and self-grade.",
      "Rehearse the capstone demo end to end.",
    ],
    theory: [
      { kind: "concept", heading: "Completing the capstone", body: "With the system deployed and hardened, complete observability (end-to-end traces incl. AI and Shopify, dashboards, alerts tied to SLOs), finalise the portfolio assets (README, architecture doc, case study, recorded demo), and run the full acceptance across AI quality, integration, and operations. Finish with an honest self-grade and a rehearsed demo that shows all three dimensions." },
      { kind: "mistakes", heading: "Finishing mistakes", body: "Partial observability (blind spots), docs that don't match the deployed system, skipping the full cross-dimension acceptance, and an unrehearsed demo." },
    ],
    examples: [
      { title: "Full acceptance (excerpt)", language: "text", code: `quality:     eval gate green; grounded/discovery/order tasks at target (live)
integration: real Shopify, guarded action + approval, isolation (live)
operations:  deployed, observability covers all failures, rollback works, secrets managed, cost tracked
docs+demo:   README/architecture/case study done; demo rehearsed across all three dimensions`, explanation: "The complete three-dimension acceptance plus the portfolio assets — the full definition of done." },
    ],
    resources: [
      res("otel", "Complete observability/dashboards.", "reference"),
      res("github", "Finalise repo/docs.", "reference"),
      res("ragSurvey", "Present quality results.", "reference"),
    ],
    exercises: [
      { title: "Observability + docs + full acceptance", problem: "Complete observability (dashboards/alerts), finalise portfolio docs, and run the full three-dimension acceptance, then self-grade.", requirements: ["Complete observability + dashboards + alerts", "README/architecture/case study/demo final", "Full acceptance across all dimensions", "Honest self-grade"], expectedOutput: "A complete, documented, fully-accepted capstone with a self-grade.", difficulty: "stretch", completionCriteria: ["Observability complete", "Docs final", "Full acceptance green"], hints: ["Close any observability blind spots", "Make docs match the deployed reality"] },
      { title: "Demo rehearsal", problem: "Rehearse the end-to-end capstone demo covering quality, integration, and operations.", requirements: ["Demo all three dimensions", "Live deploy/observability moment", "Timed + smooth"], expectedOutput: "A rehearsed demo showcasing the full production system.", difficulty: "medium", completionCriteria: ["All dimensions shown", "Smooth"], hints: ["Show a trace/dashboard and a guarded action", "Rehearse timing"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why must the capstone acceptance run across all three dimensions together?", answer: "Because 'production-ready' means quality, integration, and operations all hold simultaneously — a system can pass one and fail another (e.g. great answers but no observability). Running the full cross-dimension acceptance proves the whole system is genuinely production-ready, not just strong in one area." },
      { type: "technical", prompt: "What should the completed observability cover for this system?", answer: "End-to-end traces across the agent, LLM calls, retrieval, and Shopify calls; metrics and dashboards for latency/errors/cost/quality SLIs; and alerts tied to SLOs and key failures (webhooks, cost). Crucially, every failure path should be observable so production issues can be detected and diagnosed." },
      { type: "scenario", prompt: "Your docs describe a feature slightly differently from the deployed system. Why fix it before the demo?", answer: "Docs that don't match reality mislead reviewers and undermine trust when the demo diverges from the README. Since the documentation is part of the portfolio deliverable and how others judge the work, align it with the actual deployed system before presenting." },
    ],
    deliverable: { type: "feature", title: "Complete capstone (build II) + demo", description: "Completed observability (dashboards/alerts), finalised portfolio docs (README, architecture, case study, demo), a full three-dimension acceptance run, an honest self-grade, and a rehearsed end-to-end demo." },
    completion: ["Observability is complete with dashboards and alerts; no blind spots.", "Portfolio docs are final and match the deployed system.", "Full acceptance across all three dimensions passes; demo rehearsed.", ...baseCompletion],
  }),

  day({
    day: 177,
    topic: "Final Verification & Launch Readiness",
    summary: "Last verification across quality, integration, and operations before the capstone presentation.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Days 175, 176"],
    dependsOn: [175, 176],
    objectives: [
      "Run the full acceptance once more and confirm green across all dimensions.",
      "Verify deploy, rollback, observability, security, and recovery live.",
      "Freeze scope and finalise all portfolio assets.",
      "Prepare the capstone presentation and self-assessment.",
    ],
    theory: [
      { kind: "concept", heading: "Final readiness", body: "The day before the capstone is for verifying and stabilising, not new features: re-run the full three-dimension acceptance, confirm the operational guarantees live (deploy, rollback, observability coverage, security, backup restore), finalise docs/demo, and prepare the presentation and self-assessment. Freeze scope — last-minute changes to a deployed, integrated system are high-risk with no recovery time." },
      { kind: "mistakes", heading: "Readiness mistakes", body: "Adding scope the night before, trusting the pipeline without re-verifying rollback/restore, unrehearsed presentation, and an over-generous self-grade." },
    ],
    examples: [
      { title: "Final readiness checklist (excerpt)", language: "text", code: `[ ] Full acceptance (quality + integration + operations): green, live
[ ] Deploy + ROLLBACK + restore: re-verified for real
[ ] Observability covers all failures; alerts live; security + cost OK
[ ] Portfolio assets final; presentation + self-assessment ready; NO new scope`, explanation: "A stabilise-and-verify checklist spanning all three dimensions plus the portfolio — the right use of the final day." },
    ],
    resources: [
      res("otel", "Final observability verification.", "reference"),
      res("github", "Final pipeline/docs check.", "reference"),
      res("owaspTop10", "Final security pass.", "reference"),
    ],
    exercises: [
      { title: "Final verification", problem: "Re-run the full acceptance, re-verify deploy/rollback/restore and observability/security live, and freeze everything.", requirements: ["Full acceptance green (all dimensions)", "Rollback + restore re-verified", "Observability/security confirmed", "Scope frozen"], expectedOutput: "A verified, frozen, presentation-ready capstone.", difficulty: "medium", completionCriteria: ["All green + verified live", "Frozen"], hints: ["Actually redo a rollback and a restore", "Stabilise, don't extend"] },
      { title: "Presentation + self-assessment", problem: "Prepare the capstone presentation and a rubric-aligned self-assessment with honest gaps.", requirements: ["Presentation across all dimensions", "Rubric-aligned self-assessment", "Honest gaps + next steps"], expectedOutput: "A ready presentation and honest self-assessment.", difficulty: "easy", completionCriteria: ["Presentation ready", "Self-assessment honest"], hints: ["One section per dimension", "List real remaining gaps"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is the final day about stabilising rather than adding features?", answer: "A deployed, integrated, multi-dimension system has many failure surfaces; a last-minute change could break quality, integration, or operations with no time to recover. The highest-value work is re-verifying everything live, finalising the portfolio, and rehearsing — so the capstone is presented in a known-good, frozen state." },
      { type: "technical", prompt: "Which operational guarantees should be re-verified for real on the final day?", answer: "Deploy and rollback (actually perform a rollback), backup restore (actually restore), and observability coverage of failure paths, plus security and cost controls. These are the 'can you actually do it?' guarantees that must be exercised, not assumed, before declaring launch readiness." },
      { type: "scenario", prompt: "You're tempted to add one more operational feature the night before. What's the disciplined choice?", answer: "Freeze scope and note it as a next step. Adding to a deployed, integrated system now risks breaking quality, integration, or operations with no recovery time. The disciplined move is to keep the verified system stable and spend the time on live re-verification and presentation rehearsal." },
    ],
    deliverable: { type: "documentation", title: "Final verification & launch readiness", description: "A final green acceptance across all three dimensions, re-verified deploy/rollback/restore and observability/security, finalised portfolio assets, a prepared capstone presentation, and an honest rubric-aligned self-assessment — scope frozen." },
    completion: ["Full acceptance is green across quality, integration, and operations.", "Deploy, rollback, restore, observability, and security are re-verified live.", "Portfolio assets, presentation, and self-assessment are ready; scope frozen.", ...baseCompletion],
  }),

  day({
    day: 178,
    topic: "Portfolio Polish & Career Launch Plan",
    summary: "Finalise the portfolio presence and build a concrete plan to land AI engineering roles.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Days 167–169, 174"],
    dependsOn: [169, 174],
    objectives: [
      "Polish the public portfolio (repo, demo, write-ups, profiles).",
      "Align resume, portfolio, and online profiles into one coherent story.",
      "Build a concrete job-search plan (targets, applications, networking).",
      "Set up continued learning to stay current.",
    ],
    theory: [
      { kind: "concept", heading: "From project to opportunities", body: "A finished project only helps your career if it's discoverable and coherently presented. Polish the public-facing portfolio (clean repo, working demo link, case study) and align it with your resume and professional profiles so they tell one story. Then make a concrete plan: target roles/companies, an application cadence, networking, and how you'll keep learning (the field moves fast) — turning the work into interviews and offers." },
      { kind: "applications", heading: "Coherent personal brand", body: "Resume, portfolio, and profiles should reinforce the same narrative (e.g. 'AI engineer who ships production, integrated AI products'). Consistency and evidence (the capstone) make you credible and memorable to recruiters and hiring managers." },
    ],
    examples: [
      { title: "Career launch plan (sketch)", language: "text", code: `portfolio: clean repo + live demo + case study (Days 167-168)
alignment: resume + LinkedIn/GitHub tell ONE story (Day 169)
job search: target roles/companies | application cadence | networking | referrals
keep learning: follow releases/papers; keep building`, explanation: "Polished, coherent assets plus a concrete, repeatable job-search and learning plan." },
    ],
    resources: [
      res("github", "Reference a polished public repo/profile.", "reference"),
      res("anthropic", "Reference staying current with releases.", "reference"),
      res("shopifyApps", "Reference the integration credential.", "reference"),
    ],
    exercises: [
      { title: "Polish + align", problem: "Polish the public portfolio and align resume, repo, and profiles into one coherent story.", requirements: ["Clean public repo + working demo link", "Case study linked", "Resume/profiles aligned", "One coherent narrative"], expectedOutput: "A discoverable, coherent portfolio and profile set.", difficulty: "medium", completionCriteria: ["Portfolio polished", "Narrative coherent"], hints: ["Test the demo link from scratch", "Make the three assets consistent"] },
      { title: "Career launch plan", problem: "Write a concrete job-search plan (targets, cadence, networking) and a continued-learning plan.", requirements: ["Target roles/companies", "Application + networking cadence", "Continued-learning plan", "Realistic + actionable"], expectedOutput: "An actionable career-launch and learning plan.", difficulty: "medium", completionCriteria: ["Plan concrete", "Learning plan included"], hints: ["Set a weekly cadence", "Plan how to stay current"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why align your resume, portfolio, and online profiles into one story?", answer: "Because recruiters and hiring managers cross-reference them; a consistent narrative backed by the same evidence (your capstone) makes you credible and memorable, while inconsistency creates doubt. One coherent story — e.g. 'ships production, integrated AI products' — reinforces itself across every touchpoint." },
      { type: "technical", prompt: "What makes a portfolio actually useful for a job search?", answer: "Discoverability and clear presentation: a clean public repo, a working demo link, and a case study that convey scope and sophistication quickly (Days 167-168), linked from an aligned resume and profiles — so someone can find it, grasp its value in minutes, and verify your claims." },
      { type: "scenario", prompt: "The field changes fast. How does your plan keep your skills current after the program?", answer: "A continued-learning plan: follow major model/tool releases and key papers, keep building (extend the capstone or new projects), and periodically update the portfolio. Ongoing learning and shipping keep both your skills and your demonstrable evidence current as the field evolves." },
    ],
    deliverable: { type: "documentation", title: "Polished portfolio + career launch plan", description: "A polished, discoverable public portfolio aligned with resume and profiles into one coherent story, plus a concrete job-search plan (targets, cadence, networking) and a continued-learning plan." },
    completion: ["The public portfolio is polished, discoverable, and demo-verified.", "Resume, portfolio, and profiles tell one coherent story.", "A concrete job-search and continued-learning plan exists.", ...baseCompletion],
  }),

  day({
    day: 179,
    topic: "Capstone Presentation & Defense",
    summary: "Present and defend the production-ready Shopify AI agent as in a real review or interview.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 177 readiness"],
    dependsOn: [177, 170, 173],
    objectives: [
      "Present the capstone across quality, integration, and operations.",
      "Defend key decisions and trade-offs under questioning.",
      "Demonstrate the live system convincingly.",
      "Incorporate feedback into final tweaks.",
    ],
    theory: [
      { kind: "concept", heading: "Presenting and defending", body: "The capstone is strongest when you can present it clearly and defend it under questioning — exactly like a design review or interview. Walk through the problem, architecture, and the three dimensions (quality, integration, operations) with a live demo, then field questions on your decisions, trade-offs, failure handling, and what you'd improve. This consolidates everything from Phase 6's interview prep against your real project." },
      { kind: "mistakes", heading: "Presentation mistakes", body: "Feature-listing without narrative, a demo that isn't rehearsed, defensive or hand-wavy answers to hard questions, and not acknowledging real limitations." },
    ],
    examples: [
      { title: "Presentation flow (sketch)", language: "text", code: `problem -> architecture -> LIVE demo (install, grounded answer, guarded action+approval)
-> operations (observability/reliability/deploy+rollback) -> results (eval/SLOs/cost)
-> Q&A: defend decisions, trade-offs, failure handling, limitations + next steps`, explanation: "A clear narrative with a live demo and an honest, confident defense — the capstone as a review/interview." },
    ],
    resources: [
      res("ragSurvey", "Reference presenting quality results.", "reference"),
      res("langgraph", "Reference defending agent design.", "reference"),
      res("shopifyApps", "Reference the integration story.", "reference"),
    ],
    exercises: [
      { title: "Present + defend", problem: "Deliver the full capstone presentation with a live demo and defend it under questioning (peer/mentor or self-recorded).", requirements: ["Clear narrative across 3 dimensions", "Live demo", "Defend decisions/trade-offs", "Acknowledge limitations"], expectedOutput: "A delivered, defended capstone presentation.", difficulty: "hard", completionCriteria: ["Narrative + live demo", "Decisions defended honestly"], hints: ["Rehearse the demo path", "Lead hard answers with the trade-off"] },
      { title: "Incorporate feedback", problem: "Capture questions/feedback from the presentation and make final tweaks to the project or narrative.", requirements: ["Capture feedback", "Prioritise", "Make final tweaks", "Update assets if needed"], expectedOutput: "Final improvements driven by presentation feedback.", difficulty: "medium", completionCriteria: ["Feedback captured", "Tweaks made"], hints: ["Note recurring questions", "Fix the clearest gaps only"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is being able to defend the capstone as important as building it?", answer: "Because reviews and interviews judge understanding, not just output: clearly presenting the architecture and dimensions, and confidently defending decisions, trade-offs, and limitations, demonstrates that you truly understand what you built and why — which is what convinces reviewers and interviewers of your capability." },
      { type: "technical", prompt: "What should the capstone presentation cover?", answer: "The problem, the architecture, and the three dimensions — AI quality (with results), real Shopify integration, and production operations (observability, reliability, deploy/rollback) — anchored by a live demo, followed by Q&A defending decisions, trade-offs, failure handling, and acknowledged limitations with next steps." },
      { type: "scenario", prompt: "An interviewer challenges a trade-off you made (e.g. requiring approval slows the flow). How do you respond well?", answer: "Acknowledge the trade-off honestly, explain the reasoning (high-impact actions on a real store warrant merchant control to prevent costly/injected mistakes), note you kept low-impact actions fast, and say what you'd reconsider or measure — showing judgment and openness rather than defensiveness." },
    ],
    deliverable: { type: "documentation", title: "Capstone presentation & defense", description: "A delivered capstone presentation across quality, integration, and operations with a live demo, a defended Q&A on decisions/trade-offs/limitations, and final tweaks from captured feedback." },
    completion: ["The capstone is presented clearly across all three dimensions with a live demo.", "Decisions and trade-offs are defended honestly under questioning.", "Feedback is captured and final tweaks are made.", ...baseCompletion],
  }),

  day({
    day: 180,
    topic: "MILESTONE: Production-Ready Shopify AI Agent Portfolio Project",
    summary: "The capstone of the program — a deployed, observable, reliable, documented Shopify AI agent, presented as a portfolio project, with a clear path to AI engineering roles.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["All 179 preceding days"],
    dependsOn: [176, 177, 179],
    objectives: [
      "Deliver the production-ready Shopify AI agent meeting the Day 180 rubric across quality, integration, and operations.",
      "Present it as a polished portfolio project with demo, docs, and case study.",
      "Demonstrate it running in production with observability, reliability, and rollback.",
      "Confirm career readiness: portfolio, resume, interview prep, and launch plan.",
    ],
    theory: [
      { kind: "concept", heading: "What you've built", body: "The Day 180 capstone is the culmination of 180 days: a production-ready Shopify AI agent that connects to real Shopify APIs, grounds answers in real data with citations, uses tools under guardrails with merchant approval, and runs deployed with full observability, reliability, CI/CD + rollback, security, and cost control — presented as a portfolio project with a demo, docs, and case study. It unifies the three career tracks into one credible, demonstrable body of work." },
      { kind: "architecture", heading: "The complete system", body: "Secure backend + auth (Phase 1) → safe, evaluated tool-using agent (Phase 2) → RAG-grounded knowledge (Phase 3) → durable MCP/approval agent platform (Phase 4) → real Shopify integration (Phase 5) → productionised and deployed with observability/reliability/CI-CD (Phase 6). Every layer is real, tested, and documented." },
      { kind: "applications", heading: "Beyond the program", body: "You now have the skills and the evidence for AI application, AI agent, and Shopify+AI engineering roles: a production system you built and understand deeply, plus the portfolio and interview preparation to turn it into opportunities. The continued-learning plan (Day 178) keeps you current as the field evolves." },
    ],
    examples: [
      { title: "Capstone definition of done (excerpt)", language: "text", code: `quality:     grounded/discovery/order tasks at target; eval gate green (live)
integration: real Shopify (OAuth/APIs/webhooks); guarded action + approval; shop isolation (live)
operations:  deployed; observability (AI+Shopify+system); reliability/degradation; CI/CD + ROLLBACK; secrets; cost tracked
portfolio:   README + architecture + case study + demo; resume + interview prep + launch plan
=> all green, verified live, presented and defended`, explanation: "The full, three-dimension, portfolio-complete definition of done for the program's capstone." },
    ],
    resources: [
      res("shopifyAdmin", "Final real-API reference.", "reference"),
      res("otel", "Final observability reference.", "reference"),
      res("twelveFactor", "Final production-readiness reference.", "reference"),
    ],
    exercises: [
      { title: "Deliver the production capstone", problem: "Deliver and verify the production-ready Shopify AI agent against the full Day 180 rubric across all three dimensions, deployed and documented.", requirements: ["Quality criteria green (live)", "Real Shopify integration + guarded action + approval + isolation (live)", "Deployed with observability, reliability, CI/CD + rollback, security, cost", "README + architecture + case study + demo"], expectedOutput: "A deployed, documented, production-ready Shopify AI agent meeting the full rubric.", difficulty: "stretch", completionCriteria: ["All three dimensions green + verified live", "Portfolio assets complete", "Deployed in production"], hints: ["Run the full cross-dimension acceptance", "Verify rollback + restore live"] },
      { title: "Career readiness confirmation", problem: "Confirm the portfolio, resume, interview prep, and launch plan are complete and self-grade against the full rubric.", requirements: ["Portfolio + resume aligned", "Interview prep done (Days 170-174)", "Launch plan ready (Day 178)", "Honest rubric self-grade"], expectedOutput: "Confirmed career readiness with an honest self-assessment.", difficulty: "medium", completionCriteria: ["Career assets complete", "Honest self-grade"], hints: ["Cross-check against Days 167-178", "Be candid about remaining gaps"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What makes the Day 180 capstone 'production-ready' rather than just complete?", answer: "It isn't only a working, integrated AI agent — it's deployed and operable: observable (every failure path visible), reliable (degrades safely), deployable with verified rollback, secure (managed secrets, least privilege), cost-controlled, recoverable, and documented. Production readiness means all three dimensions — quality, integration, and operations — hold together in a system others can depend on." },
      { type: "technical", prompt: "How does the capstone realise all three career tracks at once?", answer: "It's simultaneously a production AI application (authenticated, grounded, reliable, deployed), a real tool-using AI agent (agent loop, guardrails, approval, memory/state, evaluation over live data), and a genuine Shopify+AI integration (OAuth, Admin APIs, webhooks, merchant approval on a real store) — one system that credibly demonstrates capability for all three role types." },
      { type: "scenario", prompt: "A hiring manager asks, 'Walk me through what you built and why it's production-ready.' Give the shape of a strong answer.", answer: "Start with the problem and the three-dimension result: a Shopify AI agent that grounds answers in real store data and acts under guardrails with merchant approval; integrated with real Admin APIs, webhooks, and shop isolation; deployed with full observability, reliability/degradation, CI/CD and verified rollback, managed secrets, and tracked cost. Back each claim with evidence (eval numbers, SLOs, a live demo of a guarded approved action and a rollback), and close honestly with limitations and next steps." },
    ],
    deliverable: { type: "milestone", title: "Production-Ready Shopify AI Agent (Program Capstone)", description: "A deployed, observable, reliable, secure, cost-controlled, and documented Shopify AI agent connected to real Shopify APIs — meeting the full Day 180 rubric across AI quality, integration, and operations — presented as a polished portfolio project (demo, docs, case study) alongside confirmed career readiness (resume, interview prep, launch plan) and an honest self-assessment." },
    completion: ["The production-ready Shopify AI agent meets the full Day 180 rubric across quality, integration, and operations.", "It is deployed and demonstrated live with observability, reliability, and rollback.", "The portfolio (demo, docs, case study), resume, interview prep, and launch plan are complete.", "An honest final self-assessment against the rubric is written.", ...baseCompletion],
  }),
];
