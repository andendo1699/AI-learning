import type { DaySpec } from "./types.js";
import { res } from "./resources.js";
import { day, baseCompletion, T } from "./authoring.js";

// Phase 4 — Days 91–120: Agent Architecture, Memory, MCP, Multi-step Workflows.
export const phase4Days: DaySpec[] = [
  day({
    day: 91,
    topic: "Agent Architecture Patterns",
    summary: "Survey the main ways to structure agents and when each pattern fits.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 39 agent loop", "Day 51 orchestration"],
    dependsOn: [39, 51],
    objectives: [
      "Compare single-agent loops, planner-executor, and multi-agent architectures.",
      "Choose an architecture based on task complexity and reliability needs.",
      "Explain the trade-off between model autonomy and coded structure.",
      "Map the Phase 2 assistant onto these patterns.",
    ],
    theory: [
      { kind: "concept", heading: "A spectrum of structure", body: "Agent architectures range from a single reason-act loop (flexible, simple) through planner-executor (a planning step produces a plan the executor follows) to multi-agent systems (specialised agents coordinating). More structure buys reliability and control at the cost of flexibility and engineering effort. The art is matching structure to the task, not maximising autonomy." },
      { kind: "tradeoffs", heading: "Autonomy vs reliability", body: "Highly autonomous single-loop agents handle open-ended tasks but are harder to make reliable/cheap. Structured architectures (fixed workflows, planner-executor, orchestrator-worker) constrain the model to known-good paths, improving reliability, cost, and debuggability for tasks with recognisable structure." },
    ],
    examples: [
      { title: "Pattern selection (sketch)", language: "text", code: `simple tool use                -> single reason-act loop
complex but known decomposition -> planner-executor (plan then run steps)
distinct specialised subtasks   -> multi-agent (orchestrator + workers)
known fixed flow                -> coded workflow (little/no model autonomy)`, explanation: "Pick the least autonomy that reliably solves the task — structure where the task has structure." },
    ],
    resources: [
      res("langgraph", "Read agent architectures (loops, plan-execute, multi-agent)."),
      res("anthropic", "Read building effective agents / patterns.", "reference"),
      res("react", "Revisit the single-loop baseline.", "reference"),
    ],
    exercises: [
      { title: "Architecture decision matrix", problem: "Build a matrix mapping task characteristics to recommended architectures with justifications.", requirements: ["≥4 task types", "Recommended architecture each", "Justification on reliability/flexibility/cost"], expectedOutput: "A reusable decision matrix for agent architecture.", difficulty: "medium", completionCriteria: ["Recommendations sound", "Trade-offs cited"], hints: ["Known structure favours less autonomy", "Open-endedness favours the loop"] },
      { title: "Classify your assistant", problem: "Describe which pattern(s) the Phase 2 assistant uses and where more structure would help.", requirements: ["Identify current pattern(s)", "Spot a reliability weak point", "Propose a structural change"], expectedOutput: "An analysis of your assistant's architecture with one improvement.", difficulty: "easy", completionCriteria: ["Pattern identified", "Improvement proposed"], hints: ["Routing (Day 51) is coded structure", "Order status could be planner-executor or coded"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why isn't 'maximise agent autonomy' the goal?", answer: "More autonomy means less control, reliability, and predictability, and higher cost. For tasks with recognisable structure, constraining the model to known-good paths (coded workflows, planner-executor) is more reliable and cheaper. You use the least autonomy that reliably solves the task." },
      { type: "technical", prompt: "What does the planner-executor pattern add over a single loop?", answer: "A distinct planning phase produces an explicit plan (steps/tools) that an executor then carries out, separating 'what to do' from 'doing it.' This improves reliability on complex-but-decomposable tasks and makes the plan inspectable, versus the loop deciding each step myopically." },
      { type: "scenario", prompt: "A task reliably decomposes into fetch→transform→summarise every time. Which architecture and why?", answer: "A coded workflow (or planner-executor with a fixed plan): the steps are known and deterministic, so hardcoding them is more reliable, cheaper, and debuggable than letting a free loop re-derive them each run." },
    ],
    deliverable: { type: "documentation", title: "Agent architecture decision guide", description: "A decision matrix mapping task characteristics to architectures, plus a classification of your Phase 2 assistant with one structural improvement." },
    completion: ["A reasoned architecture decision matrix exists.", "Your assistant is mapped onto the patterns.", "You can justify structure vs autonomy trade-offs.", ...baseCompletion],
  }),

  day({
    day: 92,
    topic: "Agent Memory: Short-Term vs Long-Term",
    summary: "Understand the kinds of memory agents need and how they differ from conversation history.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 25 conversation state", "Day 61 embeddings"],
    dependsOn: [25, 61],
    objectives: [
      "Distinguish working (short-term) memory from persistent (long-term) memory.",
      "Identify what should be remembered across sessions and what shouldn't.",
      "Compare structured memory (facts) and semantic memory (embeddings).",
      "Design a memory model for a personal assistant.",
    ],
    theory: [
      { kind: "concept", heading: "Kinds of memory", body: "Short-term/working memory is the current conversation context (Day 25) — bounded by the window. Long-term memory persists across sessions: user preferences, facts, past decisions, and summaries, stored outside the window and retrieved when relevant. Long-term memory is what makes an assistant feel like it 'knows you' rather than starting fresh each time." },
      { kind: "tradeoffs", heading: "Structured vs semantic memory", body: "Structured memory stores explicit facts (user's name, plan, settings) queryable by key — precise and reliable. Semantic memory stores embedded text snippets retrieved by similarity — flexible for fuzzy recall. Real systems combine both: structured for known attributes, semantic for free-form recall. Storing everything forever is neither useful nor private — decide what's worth remembering." },
    ],
    examples: [
      { title: "A memory model (sketch)", language: "text", code: `working:   current conversation window (short-term, in-context)
structured: { userId, preferences, knownFacts, activePlan }  (key-value, reliable)
semantic:   embedded memory snippets {text, embedding, createdAt}  (similarity recall)
policy:    what to persist, for how long, and what to forget (privacy)`, explanation: "Combine precise structured facts with flexible semantic recall, governed by a retention/forgetting policy." },
    ],
    resources: [
      res("langgraph", "Read memory concepts (short-term/long-term).", "reference"),
      res("langchain", "Read memory types and stores.", "reference"),
      res("anthropic", "Read context/memory management guidance.", "reference"),
    ],
    exercises: [
      { title: "Design a memory model", problem: "Design the memory model for a personal assistant: what's working, structured, and semantic, plus a retention policy.", requirements: ["Classify memory into the three kinds", "Decide what to persist/forget", "A retention/privacy policy", "A storage sketch"], expectedOutput: "A documented memory model with a retention policy.", difficulty: "medium", completionCriteria: ["Three memory kinds addressed", "Retention/privacy considered"], hints: ["Preferences → structured", "Free-form recall → semantic"] },
      { title: "Remember vs forget", problem: "For 10 pieces of information, decide whether to store them (and how) or not, with privacy reasoning.", requirements: ["10 items", "Store (structured/semantic)/forget decision", "Privacy justification"], expectedOutput: "A classification reviewers agree is sensible and privacy-aware.", difficulty: "easy", completionCriteria: ["Sensible storage choices", "Privacy considered"], hints: ["Don't persist sensitive data needlessly", "Stable attributes → structured"] },
    ],
    questions: [
      { type: "conceptual", prompt: "How does long-term memory differ from conversation history?", answer: "Conversation history is short-term/working memory bounded by the context window and the current session; long-term memory persists across sessions (preferences, facts, summaries) stored outside the window and retrieved when relevant, so the agent carries knowledge forward between conversations." },
      { type: "technical", prompt: "When would you use structured vs semantic memory?", answer: "Structured (key-value) for known, precise attributes you'll query by key (name, plan, settings) — reliable and exact. Semantic (embedded snippets) for fuzzy, free-form recall retrieved by similarity (past discussions, notes). Combine both: structured for knowns, semantic for open-ended recall." },
      { type: "scenario", prompt: "An assistant keeps forgetting a user's stated preferences between sessions. What's missing and how do you add it?", answer: "Long-term memory: persist preferences in structured memory keyed to the user, and load/retrieve them into context at the start of each session so the agent applies them — rather than relying only on the ephemeral conversation window." },
    ],
    deliverable: { type: "documentation", title: "Agent memory model", description: "A documented memory model (working/structured/semantic) with a retention/privacy policy and a store/forget classification exercise." },
    completion: ["The three memory kinds are distinguished and modelled.", "A retention/privacy policy is defined.", "You can justify structured vs semantic choices.", ...baseCompletion],
  }),

  day({
    day: 93,
    topic: "Implementing Long-Term Memory",
    summary: "Build persistent structured and semantic memory the agent can write to and recall from.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 92 memory model", "Day 66 ingestion"],
    dependsOn: [92, 66],
    objectives: [
      "Persist structured memory (preferences/facts) per user with Prisma.",
      "Store semantic memories as embeddings in the vector store.",
      "Expose memory write/read as agent tools (remember / recall).",
      "Keep memory per-user isolated and governed by the retention policy.",
    ],
    theory: [
      { kind: "architecture", heading: "Memory as tools + stores", body: "Give the agent a structured store (Prisma rows for facts/preferences) and a semantic store (embedded snippets in the vector DB), plus tools: remember (write a fact/snippet) and recall (retrieve relevant memories). Writes go through the retention policy; reads are per-user filtered (reuse RAG isolation). This lets the agent accumulate and use knowledge across sessions." },
      { kind: "mistakes", heading: "Memory implementation mistakes", body: "No per-user isolation (cross-user memory leakage), unbounded growth (store everything forever), remembering sensitive data against policy, and no dedup (storing the same fact repeatedly)." },
    ],
    examples: [
      { title: "remember / recall tools (sketch)", code: `const remember: Tool<{ text: string; kind: "fact"|"preference" }> = {
  name: "remember", description: "Persist a durable fact/preference about the user.",
  input: z.object({ text: z.string(), kind: z.enum(["fact","preference"]) }),
  async run(a, ctx) { return saveMemory(ctx.userId, a.kind, a.text); }, // policy-checked, per-user
};
const recall: Tool<{ query: string }> = {
  name: "recall", description: "Retrieve relevant memories about the user.",
  input: z.object({ query: z.string() }),
  async run(a, ctx) { return retrieveMemories(ctx.userId, a.query); },   // per-user filtered
};`, explanation: "Memory is agent tools over per-user stores; writes respect the policy, reads are isolated like RAG." },
    ],
    resources: [
      res("prismaClient", "Reference structured memory persistence.", "reference"),
      res("chroma", "Reference semantic memory storage/retrieval.", "reference"),
      res("langgraph", "Read persistent memory implementation patterns.", "reference"),
    ],
    exercises: [
      { title: "Build memory stores + tools", problem: "Implement structured + semantic memory per user and expose remember/recall tools to the agent.", requirements: ["Structured store (Prisma)", "Semantic store (embeddings)", "remember/recall tools", "Per-user isolation + policy on writes"], expectedOutput: "The agent can persist and later recall user-specific memories, isolated per user.", difficulty: "hard", completionCriteria: ["Memory persists across sessions", "Per-user isolation enforced"], hints: ["Reuse RAG isolation for recall", "Dedup similar memories on write"] },
      { title: "Cross-session recall demo", problem: "Show the agent recalling a preference set in a previous session in a new session.", requirements: ["Set a preference in session 1", "New session recalls it", "Prove another user can't recall it"], expectedOutput: "The preference carries across sessions and is isolated per user.", difficulty: "medium", completionCriteria: ["Cross-session recall works", "Isolation proven"], hints: ["Load/recall at session start", "Test with two users"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why route memory writes through a retention/policy check?", answer: "To avoid storing sensitive data, redundant facts, or things that shouldn't persist — keeping memory useful, private, and bounded. Writing everything unconditionally causes privacy risk and unbounded, low-signal growth." },
      { type: "technical", prompt: "How is per-user isolation enforced for recall, and what does it reuse?", answer: "Recall filters the memory store by the authenticated user id (for semantic memory, the same identity-derived filter used in RAG retrieval). It reuses the Day 71 isolation pattern so one user can never recall another user's memories." },
      { type: "scenario", prompt: "The agent stores the same preference five times across a session, cluttering recall. What's the fix?", answer: "Deduplicate on write — check for an existing similar memory (by key for structured, by similarity for semantic) and update rather than insert a duplicate, keeping memory clean and recall high-signal." },
    ],
    deliverable: { type: "feature", title: "Persistent agent memory", description: "Per-user structured and semantic memory stores with remember/recall tools, policy-checked writes, deduplication, and isolation, demonstrated across sessions." },
    completion: ["Memory persists across sessions via remember/recall tools.", "Memory is per-user isolated and policy-governed.", "Duplicate memories are avoided.", ...baseCompletion],
  }),

  day({
    day: 94,
    topic: "Memory Retrieval & Relevance",
    summary: "Decide what to recall and inject into context, and keep memory from overwhelming the window.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 93 memory", "Day 50 context control"],
    dependsOn: [93, 50],
    objectives: [
      "Retrieve only relevant memories for the current task/turn.",
      "Blend structured facts (always-loaded) with semantic recall (query-driven).",
      "Budget memory's share of the context window.",
      "Avoid stale or contradictory memories degrading answers.",
    ],
    theory: [
      { kind: "concept", heading: "Relevance and budget", body: "Not all memory belongs in every prompt. Load a small set of always-relevant structured facts (name, key preferences) plus semantically retrieved memories relevant to the current query. Budget memory's token share so it doesn't crowd out the task. Irrelevant or excessive memory hurts — it dilutes attention and adds cost." },
      { kind: "mistakes", heading: "Memory-retrieval mistakes", body: "Dumping all memory into context (cost, dilution), recalling stale/contradictory memories (wrong answers), never updating/expiring memories, and letting semantic recall surface irrelevant snippets (no threshold)." },
    ],
    examples: [
      { title: "Assemble memory into context (sketch)", code: `const facts = await loadKeyFacts(ctx.userId);                 // small, always-loaded
const recalled = await retrieveMemories(ctx.userId, query, { k: 3, minScore: 0.35 }); // relevant only
const memoryBlock = render([...facts, ...recalled].slice(0, MEMORY_BUDGET_ITEMS));
// prepend memoryBlock to the prompt within the memory token budget`, explanation: "Always-load a few key facts; semantically recall a few relevant memories; cap by budget to protect the window." },
    ],
    resources: [
      res("langgraph", "Read memory retrieval/relevance strategies.", "reference"),
      res("langchain", "Read combining retrievers and memory.", "reference"),
      res("anthropic", "Read context budgeting guidance.", "reference"),
    ],
    exercises: [
      { title: "Relevant memory assembly", problem: "Implement memory assembly that always-loads key facts and semantically recalls only relevant memories within a token budget.", requirements: ["Always-load key structured facts", "Thresholded semantic recall", "Enforce a memory token/item budget", "Inject into the prompt"], expectedOutput: "Prompts include only relevant memory within budget; irrelevant memory is excluded.", difficulty: "hard", completionCriteria: ["Only relevant memory injected", "Budget enforced"], hints: ["Threshold semantic recall like RAG", "Cap items/tokens"] },
      { title: "Stale/contradiction handling", problem: "Introduce a stale and a contradictory memory and show your system updates/supersedes rather than using both.", requirements: ["A stale + a contradictory memory", "Update/supersede logic", "Demonstrate correct recall"], expectedOutput: "Outdated memories are superseded; contradictions don't corrupt answers.", difficulty: "medium", completionCriteria: ["Stale superseded", "No contradiction in context"], hints: ["Timestamp memories; prefer recent", "Supersede on update rather than append"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why not inject all of a user's memory into every prompt?", answer: "It wastes tokens (cost), dilutes the model's attention with irrelevant detail (hurting quality), and can surface stale/contradictory memories. You inject only relevant memory (key facts + thresholded semantic recall) within a budget." },
      { type: "technical", prompt: "How do you combine structured and semantic memory at prompt-assembly time?", answer: "Always-load a small set of key structured facts (reliable, cheap), and query-retrieve a few semantically relevant memories above a similarity threshold; merge them within a memory token/item budget before injecting into the prompt." },
      { type: "scenario", prompt: "The agent references an outdated preference the user changed last week. What memory behaviour is missing?", answer: "Memory updating/superseding with recency: changed preferences should update (or supersede) the old memory, and recall should prefer the most recent, so stale facts aren't injected. Timestamping and update-on-change fix this." },
    ],
    deliverable: { type: "feature", title: "Relevant, budgeted memory recall", description: "Memory assembly that always-loads key facts and thresholded-recalls relevant memories within a token budget, with stale/contradiction handling via recency and supersession." },
    completion: ["Only relevant memory is injected, within a budget.", "Stale/contradictory memories are superseded.", "You can explain memory relevance vs context cost.", ...baseCompletion],
  }),

  day({
    day: 95,
    topic: "Agent State Management & Persistence",
    summary: "Model and persist agent run state so multi-step work survives restarts and can resume.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 44 approvals", "Day 52 run persistence"],
    dependsOn: [44, 52],
    objectives: [
      "Model explicit agent run state (status, step, messages, pending actions).",
      "Persist state so a run survives process restarts.",
      "Resume a run from persisted state (incl. after approval).",
      "Keep state transitions well-defined and auditable.",
    ],
    theory: [
      { kind: "concept", heading: "Agents are stateful processes", body: "A multi-step agent run has state: where it is (step), its message history, pending approvals, and outcome. Holding this only in memory means a crash or deploy loses the run, and async approval (Day 44) is impossible. Persisting explicit, well-defined run state makes runs durable, resumable, and auditable." },
      { kind: "mistakes", heading: "State mistakes", body: "In-memory-only state (lost on restart), ambiguous status values (can't tell what a run is doing), no clear transitions (invalid states), and persisting too little to resume (can't reconstruct the run)." },
    ],
    examples: [
      { title: "Persisted run state (sketch)", language: "text", code: `AgentRun { id, userId, status: running|awaiting_approval|completed|failed,
           step, messages(JSON), pendingAction?(JSON), result?, trace(JSON) }
transitions: running -> awaiting_approval -> running -> completed | failed
resume(runId): load state -> continue the loop from 'step' with 'messages'`, explanation: "Explicit status and enough persisted context to reconstruct and continue the run after any interruption." },
    ],
    resources: [
      res("langgraph", "Read persistence/checkpointers and state.", "reference"),
      res("prismaClient", "Reference persisting run state + JSON fields.", "reference"),
      res("anthropic", "Reference durable multi-step agent patterns.", "reference"),
    ],
    exercises: [
      { title: "Persist & resume runs", problem: "Model AgentRun state in Prisma, persist it each step, and resume a run from storage after a simulated restart.", requirements: ["Run state model with clear statuses", "Persist per step", "resume(runId) continues correctly", "Survives a restart"], expectedOutput: "A run interrupted mid-way resumes from persisted state and completes.", difficulty: "hard", completionCriteria: ["Resume works after restart", "Status transitions valid"], hints: ["Persist messages + step", "Reload and continue the loop"] },
      { title: "Approval resume", problem: "Integrate with the Day 44 approval gate so an approved run resumes from persisted state (possibly in a new request).", requirements: ["Pause → persist awaiting_approval", "Approve → load state → resume", "Works across requests"], expectedOutput: "An approval pauses the run durably and resumes it on approval.", difficulty: "medium", completionCriteria: ["Async approval resume works", "State consistent"], hints: ["Store pendingAction with the run", "Resume rebuilds messages from state"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why must agent run state be persisted, not just held in memory?", answer: "So runs survive process restarts/deploys and support asynchronous steps like human approval that may complete much later or on a different instance. In-memory-only state is lost on any interruption, making durable, resumable multi-step agents impossible." },
      { type: "technical", prompt: "What must persisted state include to resume a run correctly?", answer: "Enough to reconstruct and continue: current status and step, the message history, any pending action awaiting approval, context (user/scopes), and the trace. With these, resume can rebuild the loop and continue from where it stopped." },
      { type: "scenario", prompt: "A deploy restarts your server while 50 agent runs are mid-flight. With persisted state, what happens?", answer: "The in-flight runs' state is already persisted, so after restart they can be resumed from their last saved step (or safely marked for retry) rather than lost — users don't lose work and approvals still complete." },
    ],
    deliverable: { type: "feature", title: "Durable agent run state", description: "A persisted AgentRun state model with well-defined transitions, per-step persistence, and resume (including after async approval) that survives restarts." },
    completion: ["Run state persists and runs resume after a restart.", "Status transitions are well-defined and auditable.", "Approval-paused runs resume from persisted state.", ...baseCompletion],
  }),

  day({
    day: 96,
    topic: "Multi-Step Workflow Design & Orchestration",
    summary: "Model complex agent work as explicit workflows/graphs with controlled branching.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 51 orchestration", "Day 95 state"],
    dependsOn: [51, 95],
    objectives: [
      "Model a multi-step task as an explicit graph of steps with transitions.",
      "Mix deterministic steps with model-driven steps in one workflow.",
      "Handle branching and conditional paths.",
      "Keep workflows persisted and resumable (reuse Day 95).",
    ],
    theory: [
      { kind: "concept", heading: "Workflows as graphs", body: "Complex agent tasks become clearer as explicit graphs: nodes are steps (deterministic code or model calls), edges are transitions (possibly conditional). This makes control flow visible and testable, mixes coded reliability with model flexibility, and (with persisted state) is durable and resumable. It's the structured end of the Day 91 spectrum." },
      { kind: "tradeoffs", heading: "Graph vs free loop", body: "A graph constrains the agent to defined paths — reliable and debuggable for structured tasks — but can't improvise beyond the graph. A free loop improvises but is less predictable. Use a graph for workflows with known structure and branches; drop to a loop node for genuinely open sub-steps." },
    ],
    examples: [
      { title: "Workflow graph (sketch)", language: "text", code: `[intake] -> [classify] --(refund)--> [verify_order] -> [approval] -> [issue_refund] -> [done]
                      \\--(question)--> [rag_answer] -> [done]
each node: deterministic or a model call; edges conditional on node output; state persisted per node`, explanation: "Explicit nodes/edges make control flow visible, testable, and resumable — coded where known, model-driven where fuzzy." },
    ],
    resources: [
      res("langgraph", "Read building graphs: nodes, edges, conditional transitions."),
      res("anthropic", "Read workflow vs agent patterns.", "reference"),
      res("prismaClient", "Reference persisting workflow state.", "reference"),
    ],
    exercises: [
      { title: "Model a workflow graph", problem: "Implement a branching workflow (e.g. classify → refund path vs question path) with deterministic and model-driven nodes, persisted per node.", requirements: ["Explicit nodes + conditional edges", "≥1 deterministic + ≥1 model node", "State persisted per node", "Resumable"], expectedOutput: "The workflow routes correctly through branches and can resume mid-way.", difficulty: "hard", completionCriteria: ["Branching works", "Resumable per node"], hints: ["Represent edges as functions of node output", "Reuse Day 95 persistence"] },
      { title: "Graph vs loop decision", problem: "Identify which parts of your assistant benefit from a graph and which should stay a free loop, and refactor one part.", requirements: ["Classify current parts", "Refactor one to a graph node (or vice versa)", "Justify"], expectedOutput: "A refactor placing structure where the task has structure.", difficulty: "medium", completionCriteria: ["Sensible placement", "Justified"], hints: ["Known branches → graph", "Open sub-step → loop node"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What do you gain by modelling a task as an explicit workflow graph?", answer: "Visible, testable control flow; the ability to mix deterministic (reliable) and model-driven (flexible) steps; conditional branching; and — with persisted state — durability and resumability. It trades improvisation for reliability where the task has known structure." },
      { type: "technical", prompt: "How can a workflow graph still accommodate genuinely open-ended sub-tasks?", answer: "Use a node that itself runs a free agent loop for that open sub-step, embedding flexibility within the structured graph. The graph handles the known control flow; the loop node handles the part that must improvise." },
      { type: "scenario", prompt: "A refund process always follows verify→approve→issue, but customer questions are open-ended. How do you structure this?", answer: "A graph with a classify node routing to a coded/structured refund workflow (verify→approval→issue) for refunds and to a free loop (or RAG) node for open-ended questions — structure where it exists, flexibility where it's needed." },
    ],
    deliverable: { type: "feature", title: "Branching, resumable workflow", description: "An explicit workflow graph mixing deterministic and model-driven nodes with conditional branching, persisted per node and resumable." },
    completion: ["A branching workflow routes correctly and is resumable.", "Deterministic and model nodes are mixed appropriately.", "You can justify graph vs free-loop placement.", ...baseCompletion],
  }),

  day({
    day: 97,
    topic: "Durable Execution, Checkpointing & Resumability",
    summary: "Make long multi-step workflows survive failures and resume exactly once, not re-doing side effects.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 95 state", "Day 43 idempotency"],
    dependsOn: [95, 43],
    objectives: [
      "Checkpoint workflow progress so a failed run resumes without repeating completed steps.",
      "Combine checkpointing with idempotent side effects for exactly-once effects.",
      "Distinguish retry-safe resumption from naive re-execution.",
      "Handle partial failures in long workflows.",
    ],
    theory: [
      { kind: "concept", heading: "Durable execution", body: "Long workflows fail midway (crashes, timeouts, upstream errors). Durable execution checkpoints progress so resumption continues from the last completed step rather than restarting — and combined with idempotent side effects (Day 43), ensures each effect happens effectively once even across retries. This is how you run reliable multi-step, side-effecting agents." },
      { kind: "mistakes", heading: "Durability mistakes", body: "Resuming by re-running from the start (duplicate side effects), checkpointing state but not making effects idempotent (double-charges on resume), and not distinguishing completed vs pending steps." },
    ],
    examples: [
      { title: "Checkpoint + idempotent step (sketch)", code: `for (const step of workflow.steps) {
  if (run.completed.includes(step.id)) continue;          // skip done steps on resume
  const out = await step.run(ctx, { idempotencyKey: \`\${run.id}:\${step.id}\` }); // exactly-once effect
  run.completed.push(step.id); run.state[step.id] = out;
  await persist(run);                                      // checkpoint after each step
}`, explanation: "Checkpoint after each step and key side effects by run+step, so resumption skips done work and never double-applies effects." },
    ],
    resources: [
      res("langgraph", "Read checkpointers and resumable execution."),
      res("rest", "Re-read idempotency for exactly-once effects.", "reference"),
      res("prismaClient", "Reference transactional checkpointing.", "reference"),
    ],
    exercises: [
      { title: "Checkpointed resume", problem: "Add checkpointing so a workflow that fails at step 3 of 5 resumes from step 3, not step 1.", requirements: ["Record completed steps", "Resume skips completed steps", "Simulate a mid-workflow failure", "Verify no repeated steps"], expectedOutput: "A failed workflow resumes from the failed step without redoing earlier steps.", difficulty: "hard", completionCriteria: ["Resume skips done steps", "No repeated work"], hints: ["Persist completed step ids", "Throw at step 3 to test"] },
      { title: "Exactly-once side effects", problem: "Combine checkpointing with idempotency keys so a side-effecting step isn't duplicated on resume.", requirements: ["Idempotency key per run+step", "Resume doesn't duplicate the effect", "Test a resume after the effect but before checkpoint"], expectedOutput: "A side effect happens exactly once even if resumed just after it ran.", difficulty: "stretch", completionCriteria: ["No duplicate effect on resume", "Idempotency verified"], hints: ["Key = runId:stepId", "Test the crash-after-effect-before-checkpoint window"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why isn't 'restart the workflow from the beginning' a safe way to recover?", answer: "Earlier steps may have side effects (charges, emails, state changes); re-running from the start repeats them, causing duplicates. Safe recovery resumes from the last checkpoint and relies on idempotent effects so completed work isn't redone or re-applied." },
      { type: "technical", prompt: "How do checkpointing and idempotency together give exactly-once effects?", answer: "Checkpointing records which steps completed so resumption skips them; idempotency keys ensure that if a step does re-run (e.g. a crash between the effect and the checkpoint), the underlying side effect is recognised and not applied twice. Together they make each effect happen effectively once." },
      { type: "scenario", prompt: "A workflow crashes right after issuing a refund but before checkpointing. On resume, how do you avoid a double refund?", answer: "The refund step uses an idempotency key (runId:stepId); on resume it re-attempts but the payment system recognises the key and returns the original result instead of issuing a second refund — so the effect stays exactly-once despite the missed checkpoint." },
    ],
    deliverable: { type: "feature", title: "Durable, exactly-once workflows", description: "Checkpointed workflow execution that resumes from the last completed step combined with idempotent side effects, verified against mid-workflow and crash-after-effect failures." },
    completion: ["Failed workflows resume from the last checkpoint.", "Side effects are exactly-once across resumes (idempotency verified).", "Completed vs pending steps are tracked.", ...baseCompletion],
  }),

  day({
    day: 98,
    topic: "Model Context Protocol (MCP) Fundamentals",
    summary: "Understand MCP: a standard way to connect agents to tools, data, and prompts.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 31 tool calling"],
    dependsOn: [31],
    objectives: [
      "Explain what MCP standardises and why it matters.",
      "Describe MCP's client-server model and core primitives (tools, resources, prompts).",
      "Contrast MCP tools with your custom tool registry.",
      "Identify when to expose/consume capabilities via MCP.",
    ],
    theory: [
      { kind: "concept", heading: "Why MCP", body: "The Model Context Protocol is an open standard for connecting AI applications to external capabilities — tools (actions), resources (data), and prompts — via a client-server model. Instead of every app hardcoding integrations, an MCP server exposes capabilities any MCP-compatible client (agent/host) can use. It's like a universal adapter between agents and the systems they act on." },
      { kind: "concept", heading: "Primitives: tools, resources, prompts", body: "MCP servers offer three things: tools (callable actions with input schemas, like your registry's tools), resources (readable data the client can fetch/subscribe to), and prompts (reusable prompt templates). A client discovers these at runtime and the host's model can use them — standardising what you've built ad hoc into an interoperable interface." },
    ],
    examples: [
      { title: "MCP vs custom registry", language: "text", code: `custom registry: tools live in your app; only your app can use them.
MCP server:      tools/resources/prompts exposed over a protocol;
                 any MCP client (your agent, Claude Desktop, IDEs) can discover + use them.
same tool concept, standardised + interoperable transport.`, explanation: "MCP generalises your tool registry into an interoperable standard other hosts can consume." },
    ],
    resources: [
      res("mcp", "Read the MCP introduction and core concepts."),
      res("mcpSpec", "Skim the specification overview (primitives, lifecycle).", "spec"),
      res("anthropicTools", "Relate MCP tools to the tool-use you built.", "reference"),
    ],
    exercises: [
      { title: "MCP concept map", problem: "Diagram MCP's client-server model and its three primitives, mapping each to something you've already built.", requirements: ["Client/server/host roles", "Tools/resources/prompts defined", "Map each to your prior work"], expectedOutput: "A concept map connecting MCP to your registry/RAG/prompts.", difficulty: "medium", completionCriteria: ["Primitives mapped correctly", "Roles clear"], hints: ["Resources ≈ your RAG data", "Tools ≈ your registry"] },
      { title: "When to use MCP", problem: "For 5 scenarios, decide whether MCP is worth it vs a custom in-app tool.", requirements: ["5 scenarios", "MCP vs custom decision", "Justify on interoperability/reuse"], expectedOutput: "A reasoned classification of when MCP adds value.", difficulty: "easy", completionCriteria: ["Interoperability reasoning sound", "Decisions defensible"], hints: ["Reused across hosts ⇒ MCP", "One-off internal tool ⇒ maybe custom"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What problem does MCP solve?", answer: "The N×M integration problem: without a standard, every AI app must custom-integrate every tool/data source. MCP standardises how agents connect to tools, resources, and prompts via a client-server protocol, so a capability exposed once (an MCP server) can be used by any MCP-compatible host." },
      { type: "technical", prompt: "Name MCP's three primitives and what each provides.", answer: "Tools (callable actions with input schemas — like your registry tools), resources (readable/subscribable data the client can fetch — like RAG sources), and prompts (reusable prompt templates). A client discovers these from a server at runtime." },
      { type: "scenario", prompt: "You built a great set of commerce tools and want other AI hosts (not just your app) to use them. How does MCP help?", answer: "Expose them as an MCP server; then any MCP-compatible client/host (your agent, desktop apps, IDEs) can discover and call them over the protocol, without each host hardcoding your integration — making your tools interoperable and reusable." },
    ],
    deliverable: { type: "documentation", title: "MCP fundamentals note", description: "A concept map of MCP's client-server model and primitives mapped to your prior work, plus a when-to-use-MCP classification." },
    completion: ["You can explain what MCP standardises and why.", "The three primitives are mapped to your prior work.", "You can decide when MCP adds value over custom tools.", ...baseCompletion],
  }),

  day({
    day: 99,
    topic: "MCP Architecture: Servers, Clients & Transports",
    summary: "Learn how MCP connections are established, negotiated, and transported.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 98 MCP basics"],
    dependsOn: [98],
    objectives: [
      "Describe the MCP connection lifecycle (initialize, capability negotiation).",
      "Compare transports (stdio, HTTP/SSE) and when to use each.",
      "Explain capability discovery (listing tools/resources/prompts).",
      "Understand the host/client/server separation.",
    ],
    theory: [
      { kind: "architecture", heading: "Host, client, server", body: "In MCP, a host application (e.g. an AI app) runs one or more clients, each connecting to a server. The client and server negotiate capabilities on connect (initialize), then the client can list and invoke the server's tools/resources/prompts. This separation lets a host aggregate many servers." },
      { kind: "concept", heading: "Transports", body: "MCP runs over transports: stdio (the server is a local subprocess — simple, great for local tools) and HTTP-based (streamable HTTP/SSE for remote servers). The protocol (JSON-RPC messages) is the same; the transport differs by whether the server is local or remote and the deployment model." },
    ],
    examples: [
      { title: "Connection lifecycle (sketch)", language: "text", code: `client -> server: initialize (protocol version, capabilities)
server -> client: initialize result (its capabilities)
client -> server: tools/list, resources/list, prompts/list (discovery)
client -> server: tools/call { name, arguments } ; server returns result
transport: stdio (local subprocess) OR streamable HTTP/SSE (remote)`, explanation: "Negotiate on connect, discover capabilities, then invoke — over stdio for local or HTTP for remote servers." },
    ],
    resources: [
      res("mcpSpec", "Read the lifecycle, transports, and messages.", "spec"),
      res("mcp", "Read transport and architecture docs."),
      res("mdnHttp", "Review SSE for the HTTP transport.", "reference"),
    ],
    exercises: [
      { title: "Lifecycle + transport diagram", problem: "Diagram the MCP connection lifecycle and annotate where stdio vs HTTP transport would be chosen.", requirements: ["initialize + discovery + call shown", "Transport choice annotated", "Host/client/server roles"], expectedOutput: "A labelled lifecycle diagram with transport guidance.", difficulty: "medium", completionCriteria: ["Lifecycle correct", "Transport choice justified"], hints: ["Local tool ⇒ stdio", "Remote/shared ⇒ HTTP"] },
      { title: "Transport trade-offs", problem: "Write up when you'd choose stdio vs HTTP transport for an MCP server, with examples.", requirements: ["Criteria (locality, deployment, auth)", "Example for each", "A recommendation rule"], expectedOutput: "A clear transport-selection guide.", difficulty: "easy", completionCriteria: ["Criteria sound", "Examples apt"], hints: ["stdio: local dev tools", "HTTP: hosted/shared servers needing auth"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What happens during MCP's initialize step?", answer: "The client and server negotiate: they exchange protocol version and capabilities so each knows what the other supports before any tools/resources are used. This capability negotiation sets up the session; discovery (listing tools/resources/prompts) follows." },
      { type: "technical", prompt: "When would you use stdio vs an HTTP transport for an MCP server?", answer: "stdio when the server runs locally as a subprocess of the host (simple, no network/auth) — ideal for local dev tools. HTTP (streamable HTTP/SSE) when the server is remote/shared and needs network transport and authentication — ideal for hosted services." },
      { type: "scenario", prompt: "You want your commerce MCP server usable by multiple remote clients with authentication. Which transport and why?", answer: "An HTTP-based transport: it supports remote connectivity and standard auth mechanisms needed for a shared, networked server, whereas stdio is for local subprocess servers without network/auth." },
    ],
    deliverable: { type: "documentation", title: "MCP architecture & transport guide", description: "A labelled connection-lifecycle diagram and a transport-selection guide (stdio vs HTTP) with examples." },
    completion: ["You can describe the MCP lifecycle and capability negotiation.", "You can choose a transport with justification.", "Host/client/server roles are clear.", ...baseCompletion],
  }),

  day({
    day: 100,
    topic: "Building an MCP Server",
    summary: "Expose your tools and data as an MCP server other hosts can connect to.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 99 MCP architecture", "Day 36 registry"],
    dependsOn: [99, 36],
    objectives: [
      "Implement an MCP server exposing tools with input schemas.",
      "Expose data as MCP resources.",
      "Run it over stdio and connect a client to verify.",
      "Reuse your existing tool logic behind the MCP interface.",
    ],
    theory: [
      { kind: "architecture", heading: "Wrapping tools as an MCP server", body: "An MCP server registers tools (name, description, input schema, handler) and resources, then serves them over a transport. You can reuse your Phase 2 tool logic: the handler calls the same underlying functions. This turns your in-app tools into an interoperable server any MCP host can use — the standardised version of your registry." },
      { kind: "mistakes", heading: "MCP server mistakes", body: "No input validation in handlers (same as any tool), leaking internal errors, exposing tools without authorization context, and not testing against a real client (assuming it works)." },
    ],
    examples: [
      { title: "MCP server tool registration (sketch)", code: `// using the MCP TypeScript SDK (@modelcontextprotocol/sdk)
server.tool("search_products",
  { query: z.string(), maxResults: z.number().default(5) },  // input schema
  async ({ query, maxResults }) => {
    const data = await searchProducts(query, maxResults);     // reuse existing logic
    return { content: [{ type: "text", text: JSON.stringify(data) }] };
  });
// then connect a transport (stdio) and run`, explanation: "Register tools with schemas and handlers that reuse your existing functions, then serve over a transport." },
    ],
    resources: [
      res("mcp", "Read 'Build an MCP server' (TypeScript) quickstart."),
      res("mcpSpec", "Reference tools/resources server features.", "spec"),
      res("zod", "Reuse for input schemas.", "reference"),
    ],
    exercises: [
      { title: "Expose tools via MCP", problem: "Build an MCP server exposing 2–3 of your commerce/knowledge tools, reusing existing logic, over stdio.", requirements: ["Register tools with schemas", "Handlers reuse existing functions", "Run over stdio", "Validate inputs"], expectedOutput: "An MCP server serving your tools, connectable by a client.", difficulty: "hard", completionCriteria: ["Tools exposed + validated", "Server runs over stdio"], hints: ["Reuse Phase 2 tool functions", "Return content blocks"] },
      { title: "Expose a resource", problem: "Expose a data resource (e.g. the product catalog or a doc) via MCP and fetch it from a client.", requirements: ["Register a resource", "Client can read it", "Access considerations noted"], expectedOutput: "A client reads the exposed resource from your server.", difficulty: "medium", completionCriteria: ["Resource readable", "Access noted"], hints: ["Resources are readable data", "Consider what should be exposed"] },
    ],
    questions: [
      { type: "conceptual", prompt: "How does an MCP server relate to the tool registry you built in Phase 2?", answer: "It's the standardised, interoperable version: the MCP server registers tools (name/description/schema/handler) just like your registry, but exposes them over the protocol so any MCP host can use them. The handlers can reuse the same underlying logic you already wrote." },
      { type: "technical", prompt: "Why still validate inputs in MCP tool handlers?", answer: "The arguments come from a client/model and are untrusted, exactly as in your own registry. The schema guides the caller but doesn't guarantee valid input, so handlers must validate before acting — the same parse-don't-trust discipline applies." },
      { type: "scenario", prompt: "You want your product tools usable both in your app and in Claude Desktop. What do you build?", answer: "An MCP server exposing those tools; your app's agent and Claude Desktop both act as MCP clients/hosts and connect to it, reusing the same server — no need to reimplement the tools per host." },
    ],
    deliverable: { type: "feature", title: "MCP server exposing your tools", description: "An MCP server exposing validated tools (reusing existing logic) and a data resource over stdio, verified by connecting a client." },
    completion: ["An MCP server exposes validated tools over stdio.", "A resource is exposed and readable by a client.", "Handlers reuse existing tool logic.", ...baseCompletion],
  }),

  day({
    day: 101,
    topic: "Building & Using an MCP Client",
    summary: "Connect to MCP servers from your agent and invoke their tools and resources.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 100 MCP server"],
    dependsOn: [100],
    objectives: [
      "Build an MCP client that connects, negotiates, and discovers capabilities.",
      "Invoke remote tools and read resources from a server.",
      "Adapt discovered MCP tools into your agent's tool registry.",
      "Handle connection and invocation errors.",
    ],
    theory: [
      { kind: "architecture", heading: "Client side", body: "An MCP client connects to a server (over a transport), initializes, discovers tools/resources/prompts, and invokes them. To use MCP tools in your agent, you adapt discovered tools into your registry's Tool interface — the loop then treats them like any other tool. This lets your agent consume external capabilities dynamically." },
      { kind: "mistakes", heading: "Client mistakes", body: "Not handling connection failure (server down), trusting server output blindly (it's external/untrusted — Day 38), not surfacing server tool errors to the agent as results, and no timeout on remote calls." },
    ],
    examples: [
      { title: "Adapt MCP tools into the registry (sketch)", code: `const client = await connectMcp(transport);
const { tools } = await client.listTools();
for (const t of tools) registry.add({
  name: t.name, description: t.description,
  input: jsonSchemaToZod(t.inputSchema),
  run: async (args) => client.callTool({ name: t.name, arguments: args }), // invoke remote
});
// now the agent loop uses MCP tools exactly like local ones`, explanation: "Discovered MCP tools are wrapped as registry tools so the existing agent loop uses them transparently." },
    ],
    resources: [
      res("mcp", "Read 'Build an MCP client' quickstart."),
      res("mcpSpec", "Reference client features / tool invocation.", "spec"),
      res("anthropicTools", "Relate to adapting tools into the loop.", "reference"),
    ],
    exercises: [
      { title: "Connect and invoke", problem: "Build a client that connects to your Day 100 server, discovers tools, and invokes one.", requirements: ["Connect + initialize", "List tools", "Invoke a tool", "Handle connection/invocation errors"], expectedOutput: "The client calls your MCP server's tool and gets a result.", difficulty: "hard", completionCriteria: ["Discovery + invocation work", "Errors handled"], hints: ["Reuse the SDK's client", "Timeout remote calls"] },
      { title: "Adapt MCP tools to the agent", problem: "Wrap discovered MCP tools into your registry so the agent uses them like local tools.", requirements: ["Convert MCP schema → Zod/registry Tool", "Register them", "Agent invokes an MCP tool in a run"], expectedOutput: "The agent uses an MCP server's tool inside its loop.", difficulty: "stretch", completionCriteria: ["MCP tool used in a run", "Treated like a local tool"], hints: ["Map input schema to your Tool interface", "Treat server output as untrusted"] },
    ],
    questions: [
      { type: "conceptual", prompt: "How do you make MCP server tools usable by your existing agent loop?", answer: "Adapt them: after discovering the server's tools, wrap each in your registry's Tool interface (schema + a run that invokes the remote tool). The agent loop then treats MCP tools identically to local ones, requiring no loop changes." },
      { type: "technical", prompt: "Why treat MCP server output as untrusted?", answer: "It comes from an external server you may not control, so it can be wrong, large, or carry injected instructions (Day 38 tool-output injection). Validate/shape it and frame it as data, never as instructions, just like any external tool result." },
      { type: "scenario", prompt: "Your agent must use tools from a third-party MCP server that occasionally goes down. What must the client handle?", answer: "Connection failures and invocation timeouts/errors — surfacing them to the agent as structured tool-result errors (so it can adapt or report), rather than crashing the run, plus treating any returned data as untrusted." },
    ],
    deliverable: { type: "feature", title: "MCP client integrated into the agent", description: "An MCP client that connects, discovers, and invokes server tools, with discovered tools adapted into the agent registry and used in a run, with error handling." },
    completion: ["The client discovers and invokes MCP server tools.", "MCP tools are used by the agent like local tools.", "Connection/invocation errors are handled.", ...baseCompletion],
  }),

  day({
    day: 102,
    topic: "MCP Security & Authorization",
    summary: "Secure MCP connections — authenticate clients and scope what servers expose.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 100 server", "Day 38 tool security", "Day 13 OAuth"],
    dependsOn: [100, 38, 13],
    objectives: [
      "Authenticate and authorize MCP clients to a remote server.",
      "Scope exposed tools/resources to the authenticated identity.",
      "Apply least privilege and confirm/guardrail destructive MCP tools.",
      "Treat the trust boundary between host, client, and server carefully.",
    ],
    theory: [
      { kind: "concept", heading: "MCP trust boundaries", body: "A remote MCP server is a real service exposing capabilities — it must authenticate clients (e.g. OAuth for HTTP transports), authorize what each identity may do, and scope tools/resources accordingly. The same principles as your API: authn, authz, least privilege, and guardrails/confirmation on destructive tools. Never expose powerful tools unauthenticated." },
      { kind: "mistakes", heading: "MCP security mistakes", body: "Unauthenticated remote servers, exposing all tools to all clients (no scoping), trusting the connecting host's claims about identity, and no guardrails/confirmation on destructive MCP tools (an MCP tool is still a tool — Day 38 applies)." },
    ],
    examples: [
      { title: "Scoped, authenticated MCP server (sketch)", language: "text", code: `HTTP transport -> OAuth/bearer auth on connect -> identity established
per request: authorize identity -> expose/allow only permitted tools/resources
destructive tools -> same guardrails + confirmation as Day 38/44
treat host/client as untrusted callers, not as the authority on identity`, explanation: "Authenticate, scope by identity, and keep guardrails — an MCP server is subject to the same security as any API." },
    ],
    resources: [
      res("mcpSpec", "Read the authorization/security section.", "spec"),
      res("oauth", "Reuse OAuth for MCP client auth.", "reference"),
      res("owaspCheat", "Apply authn/authz cheat sheets to MCP.", "reference"),
    ],
    exercises: [
      { title: "Authenticate + scope an MCP server", problem: "Add authentication to a remote (HTTP) MCP server and scope exposed tools/resources to the authenticated identity.", requirements: ["Auth on connect", "Per-identity tool/resource scoping", "Least privilege", "Reject unauthenticated"], expectedOutput: "Only authenticated, authorized clients can use scoped tools.", difficulty: "stretch", completionCriteria: ["Auth enforced", "Scoping by identity"], hints: ["Reuse OAuth/bearer concepts", "Different identities see different tools"] },
      { title: "Guardrail a destructive MCP tool", problem: "Ensure a destructive tool exposed via MCP still requires confirmation and enforces authorization.", requirements: ["Confirmation gate on the MCP tool", "Authorization in the handler", "Test unauthorized + unconfirmed paths"], expectedOutput: "A destructive MCP tool can't be run unauthorized or unconfirmed.", difficulty: "medium", completionCriteria: ["Authz + confirmation enforced", "Both bad paths rejected"], hints: ["Reuse Day 38/44 patterns", "MCP doesn't exempt you from guardrails"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why must a remote MCP server enforce its own authentication and authorization?", answer: "Because it exposes real capabilities over the network to clients it doesn't control; without authn/authz, anyone could invoke its tools or read its resources. It's a service subject to the same security as any API — authenticate clients, authorize by identity, apply least privilege." },
      { type: "technical", prompt: "Do guardrails and confirmation still apply to destructive tools exposed via MCP?", answer: "Yes — an MCP tool is still a tool. Destructive ones need the same server-side authorization, guardrails, and human confirmation (Day 38/44); exposing them via MCP doesn't remove the risk, and the connecting host/client isn't a trust authority." },
      { type: "scenario", prompt: "A teammate exposes a 'delete_customer' tool on an unauthenticated public MCP server 'for testing'. What's wrong?", answer: "A powerful destructive tool is reachable by anyone with no authentication, authorization, or confirmation — a severe security hole. It must require client authentication, identity-scoped authorization, and confirmation/guardrails, and ideally never be publicly exposed." },
    ],
    deliverable: { type: "feature", title: "Secured MCP server", description: "A remote MCP server with client authentication, per-identity tool/resource scoping (least privilege), and guardrails/confirmation on destructive tools, with tests for unauthorized/unconfirmed paths." },
    completion: ["The MCP server authenticates and authorizes clients.", "Tools/resources are scoped by identity (least privilege).", "Destructive MCP tools keep guardrails/confirmation.", ...baseCompletion],
  }),

  day({
    day: 103,
    topic: "Multi-Agent Systems: Roles & Communication",
    summary: "Understand when multiple coordinating agents beat one, and how they communicate.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 91 architecture"],
    dependsOn: [91],
    objectives: [
      "Explain when a multi-agent design helps and when it adds needless complexity.",
      "Describe agent roles (specialists) and communication patterns.",
      "Identify coordination challenges (consistency, loops, cost).",
      "Sketch a multi-agent design for a realistic task.",
    ],
    theory: [
      { kind: "concept", heading: "When multiple agents help", body: "Multiple specialised agents help when a task decomposes into distinct responsibilities (research, writing, review) that benefit from focused prompts/tools, or when parallelism helps. They communicate by passing messages/results (often via an orchestrator). But multi-agent adds coordination cost, latency, and failure surface — a single well-designed agent often wins. Use multi-agent only when the decomposition is real." },
      { kind: "tradeoffs", heading: "Coordination costs", body: "More agents mean more LLM calls (cost), more latency (unless parallel), and harder reliability (agents can disagree, loop, or lose context between them). The benefits — specialisation, parallelism, separation of concerns — must outweigh these. Prefer the simplest design that meets the need." },
    ],
    examples: [
      { title: "Role decomposition (sketch)", language: "text", code: `task: "research a topic and write a cited brief"
researcher agent -> gathers + cites sources (RAG tools)
writer agent     -> drafts from the researcher's findings
reviewer agent   -> checks faithfulness/quality, requests fixes
orchestrator     -> routes between them, decides when done`, explanation: "Specialised roles with an orchestrator — justified when subtasks genuinely differ in prompt/tools/skills." },
    ],
    resources: [
      res("anthropic", "Read multi-agent patterns and when to use them."),
      res("langgraph", "Read multi-agent / subgraph patterns.", "reference"),
      res("react", "Baseline single-agent reasoning for contrast.", "reference"),
    ],
    exercises: [
      { title: "Multi-agent vs single", problem: "For 4 tasks, decide single- vs multi-agent and justify, including coordination cost.", requirements: ["4 tasks", "Single/multi decision", "Coordination cost considered"], expectedOutput: "A reasoned classification favouring simplicity where appropriate.", difficulty: "medium", completionCriteria: ["Justified decisions", "Costs weighed"], hints: ["Distinct responsibilities ⇒ multi", "Beware needless complexity"] },
      { title: "Design a multi-agent system", problem: "Sketch a multi-agent design (roles, communication, orchestrator, stopping) for a research-and-write task.", requirements: ["Defined roles", "Communication pattern", "Orchestration + termination", "Failure/coordination notes"], expectedOutput: "A multi-agent design with clear roles and coordination.", difficulty: "hard", completionCriteria: ["Roles + communication clear", "Coordination addressed"], hints: ["Orchestrator routes + decides done", "Bound the back-and-forth"] },
    ],
    questions: [
      { type: "conceptual", prompt: "When does a multi-agent design genuinely help, and when is it over-engineering?", answer: "It helps when a task decomposes into distinct responsibilities benefiting from specialised prompts/tools, or when parallelism matters. It's over-engineering when a single agent could do it — the added coordination cost, latency, and failure surface then outweigh the benefits." },
      { type: "technical", prompt: "What coordination challenges do multi-agent systems introduce?", answer: "Higher cost (more LLM calls) and latency, context loss between agents, agents disagreeing or looping, and the need for an orchestrator to route, resolve, and decide termination. These must be managed or the system becomes unreliable and expensive." },
      { type: "scenario", prompt: "A teammate proposes five agents for a task one good agent handles. How do you respond?", answer: "Push back on complexity: five agents multiply cost, latency, and failure modes for a task without distinct sub-responsibilities. Recommend the single well-designed agent unless a concrete decomposition (specialisation or parallelism) justifies the coordination overhead." },
    ],
    deliverable: { type: "documentation", title: "Multi-agent design & decision guide", description: "A single-vs-multi-agent decision classification and a multi-agent design (roles, communication, orchestration, termination) for a realistic task." },
    completion: ["You can decide single vs multi-agent with cost reasoning.", "A multi-agent design with roles and coordination exists.", "You can name the coordination challenges.", ...baseCompletion],
  }),

  day({
    day: 104,
    topic: "Orchestrator-Worker & Agent Delegation",
    summary: "Implement a coordinating agent that delegates subtasks to worker agents and synthesises results.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 103 multi-agent", "Day 95 state"],
    dependsOn: [103, 95],
    objectives: [
      "Implement an orchestrator that decomposes a task and delegates to workers.",
      "Pass context to workers and collect their results.",
      "Run independent subtasks in parallel where possible.",
      "Bound the coordination (cost, iterations) and handle worker failures.",
    ],
    theory: [
      { kind: "architecture", heading: "Orchestrator-worker", body: "A common, reliable multi-agent pattern: an orchestrator agent breaks a task into subtasks and delegates each to a worker agent (a focused agent/tool), then synthesises the workers' results. Workers can run in parallel if independent. The orchestrator owns coordination, termination, and error handling — keeping the pattern bounded and debuggable." },
      { kind: "mistakes", heading: "Delegation mistakes", body: "Unbounded orchestration (workers spawning workers endlessly), not passing enough context to workers (they fail), serial execution of independent workers (slow), and no handling when a worker fails (whole task dies)." },
    ],
    examples: [
      { title: "Orchestrator delegating in parallel (sketch)", code: `const subtasks = await orchestrator.plan(task);                 // decompose
const results = await Promise.all(                               // parallel where independent
  subtasks.map((s) => runWorker(s.type, s.input, ctx).catch((e) => ({ ok: false, error: e }))));
return orchestrator.synthesise(task, results);                   // combine, handle failures`, explanation: "Decompose → delegate (parallel, per-worker error handling) → synthesise; the orchestrator bounds and coordinates." },
    ],
    resources: [
      res("anthropic", "Read orchestrator-worker / delegation patterns."),
      res("langgraph", "Read subgraph/worker patterns.", "reference"),
      res("node", "Reuse Promise.all for parallel workers.", "reference"),
    ],
    exercises: [
      { title: "Build an orchestrator-worker system", problem: "Implement an orchestrator that decomposes a task, delegates to ≥2 worker types (parallel where independent), and synthesises results.", requirements: ["Decomposition step", "≥2 worker types", "Parallel independent workers", "Synthesis + per-worker error handling", "Bounded coordination"], expectedOutput: "The orchestrator completes a decomposable task via delegated workers.", difficulty: "stretch", completionCriteria: ["Delegation works", "Parallel + failure-handled", "Bounded"], hints: ["Reuse your agent loop for workers", "Catch per worker, synthesise partials"] },
      { title: "Coordination bounds", problem: "Add limits (max workers, depth, cost) and prove the system can't spawn unbounded work.", requirements: ["Max workers/depth/cost", "Graceful stop at limits", "Test an over-decomposition case"], expectedOutput: "Coordination is bounded and stops cleanly at limits.", difficulty: "medium", completionCriteria: ["Bounds enforced", "Clean stop"], hints: ["Reuse Day 41 limit ideas at the orchestration level", "No worker spawns workers past a depth"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What does the orchestrator own in an orchestrator-worker system?", answer: "Task decomposition, delegation to workers, coordination (incl. parallelism), termination, and error handling/synthesis. Centralising coordination in the orchestrator keeps the multi-agent system bounded, debuggable, and reliable." },
      { type: "technical", prompt: "How do you keep orchestration from spawning unbounded work?", answer: "Apply limits at the orchestration level: max workers, max depth (so workers can't recursively spawn endlessly), and a cost budget — stopping cleanly when exceeded, analogous to the loop limits from Day 41." },
      { type: "scenario", prompt: "Three independent sub-analyses are needed but your orchestrator runs them one by one and it's slow. What's the fix?", answer: "Run the independent workers in parallel with Promise.all, collapsing total latency to roughly the slowest worker, with per-worker error handling so one failure doesn't abort the synthesis." },
    ],
    deliverable: { type: "feature", title: "Orchestrator-worker agent system", description: "An orchestrator that decomposes tasks, delegates to parallel worker agents with per-worker error handling, synthesises results, and bounds coordination (max workers/depth/cost)." },
    completion: ["The orchestrator delegates and synthesises worker results.", "Independent workers run in parallel with failure handling.", "Coordination is bounded and stops cleanly.", ...baseCompletion],
  }),

  day({
    day: 105,
    topic: "Planning, Task Decomposition & Reflection",
    summary: "Give agents explicit planning and self-correction to handle complex tasks reliably.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 45 planning", "Day 104 orchestration"],
    dependsOn: [45, 104],
    objectives: [
      "Implement explicit planning/decomposition before execution.",
      "Add a reflection step where the agent critiques and corrects its own work.",
      "Decide when reflection is worth the cost.",
      "Measure whether planning/reflection improves outcomes.",
    ],
    theory: [
      { kind: "concept", heading: "Plan, act, reflect", body: "For complex tasks, explicit planning (decompose into steps/subtasks before acting) and reflection (the agent reviews its output against criteria and revises) improve reliability. Reflection catches errors the first pass missed — but each adds LLM calls, so apply them where they measurably help (hard tasks, high-stakes output), not reflexively." },
      { kind: "mistakes", heading: "Planning/reflection mistakes", body: "Reflecting on everything (cost), unbounded reflect-revise loops, plans the agent then ignores, and no measurement of whether planning/reflection actually helped (so you can't justify the cost)." },
    ],
    examples: [
      { title: "Reflection loop (bounded)", code: `let draft = await agent.produce(task);
for (let i = 0; i < maxReflections; i++) {
  const critique = await agent.reflect(task, draft, criteria); // self-critique vs criteria
  if (critique.ok) break;
  draft = await agent.revise(draft, critique);                  // targeted revision
}
return draft;`, explanation: "A bounded critique-revise loop improves quality on hard tasks; the cap prevents endless reflection." },
    ],
    resources: [
      res("anthropic", "Read planning and reflection/self-correction patterns."),
      res("react", "Revisit reasoning-before-acting.", "reference"),
      res("langgraph", "Read reflection/self-critique graph patterns.", "reference"),
    ],
    exercises: [
      { title: "Add planning + reflection", problem: "Add an explicit planning step and a bounded reflection loop to an agent task, and evaluate the effect.", requirements: ["Planning/decomposition step", "Bounded reflect-revise loop", "Clear reflection criteria", "Evaluate vs baseline"], expectedOutput: "Measured improvement on a hard task from planning/reflection (or evidence it didn't help).", difficulty: "stretch", completionCriteria: ["Planning + reflection implemented", "Effect measured"], hints: ["Reuse the Day 47 eval harness", "Cap reflections"] },
      { title: "When to reflect", problem: "Determine for which task types reflection pays off and encode a rule to apply it selectively.", requirements: ["Compare reflect vs no-reflect on task types", "A selective rule", "Cost noted"], expectedOutput: "A rule applying reflection only where it helps, with cost awareness.", difficulty: "medium", completionCriteria: ["Rule justified by data", "Cost considered"], hints: ["Hard/high-stakes tasks benefit most", "Simple tasks rarely do"] },
    ],
    questions: [
      { type: "conceptual", prompt: "How does a reflection step improve agent output?", answer: "The agent critiques its own draft against explicit criteria and revises, catching errors, omissions, or faithfulness issues the first pass missed. On complex/high-stakes tasks this bounded critique-revise loop raises quality beyond a single generation." },
      { type: "technical", prompt: "Why bound and selectively apply reflection?", answer: "Each reflection and revision is extra LLM calls (cost/latency), and an unbounded loop could run indefinitely. Bounding caps cost and guarantees termination; applying it selectively (only where it measurably helps) avoids paying for reflection on tasks that don't benefit." },
      { type: "scenario", prompt: "Reflection improved quality on complex reports but doubled cost on simple lookups with no benefit. What do you change?", answer: "Apply reflection selectively: enable it for complex/high-stakes tasks where the eval showed improvement, and skip it for simple tasks where it added cost without quality gains — a rule driven by measured benefit." },
    ],
    deliverable: { type: "feature", title: "Planning + reflection for agents", description: "Explicit planning and a bounded reflection/self-correction loop with clear criteria, applied selectively based on measured benefit." },
    completion: ["Planning and bounded reflection are implemented.", "Their effect is measured against a baseline.", "Reflection is applied selectively with cost awareness.", ...baseCompletion],
  }),

  day({
    day: 106,
    topic: "Error Recovery & Compensation in Workflows (Sagas)",
    summary: "Undo or compensate completed steps when a later step in a multi-step workflow fails.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 97 durable execution", "Day 43 side effects"],
    dependsOn: [97, 43],
    objectives: [
      "Explain the saga pattern: per-step compensating actions for distributed/multi-step workflows.",
      "Implement compensation to roll back completed side effects on failure.",
      "Decide between retry, compensate, and escalate.",
      "Keep the system consistent after partial failures.",
    ],
    theory: [
      { kind: "concept", heading: "Why compensation", body: "A single DB transaction can't span multiple external side effects (charge a card, reserve stock, email). When a later step fails, you can't simply roll back a committed external effect — instead you run compensating actions (refund the charge, release the stock) to undo prior steps. This is the saga pattern: each step has a compensation, applied in reverse on failure, to restore consistency." },
      { kind: "mistakes", heading: "Compensation mistakes", body: "No compensation (partial failures leave inconsistent state — charged but no order), non-idempotent compensations (double-refunds on retry), not persisting which steps need compensating, and compensating for steps that didn't actually complete." },
    ],
    examples: [
      { title: "Saga with compensation (sketch)", code: `const done: Step[] = [];
try {
  for (const step of saga) { await step.run(ctx); done.push(step); } // forward
} catch (e) {
  for (const step of done.reverse())                                 // compensate in reverse
    await step.compensate(ctx).catch(logButContinue);                // idempotent undo
  throw e; // or escalate
}`, explanation: "On failure, run each completed step's idempotent compensation in reverse to restore consistency." },
    ],
    resources: [
      res("langgraph", "Read error-handling/compensation in workflows.", "reference"),
      res("rest", "Idempotency for compensations.", "reference"),
      res("anthropic", "Reliability patterns for multi-step agents.", "reference"),
    ],
    exercises: [
      { title: "Implement a saga", problem: "Build a multi-step workflow (e.g. reserve stock → charge → create order) where a failure triggers compensating undos in reverse.", requirements: ["≥3 steps with side effects", "A compensation per step", "Failure triggers reverse compensation", "Idempotent compensations"], expectedOutput: "A late failure leaves the system consistent (prior effects compensated).", difficulty: "stretch", completionCriteria: ["Compensation restores consistency", "Idempotent undos"], hints: ["Track completed steps", "Compensate only completed steps"] },
      { title: "Retry vs compensate vs escalate", problem: "Add logic to choose retry, compensate, or escalate per failure type, and test each path.", requirements: ["Classify failures", "Route to retry/compensate/escalate", "Test all three"], expectedOutput: "Failures are handled by the appropriate strategy and the system stays consistent.", difficulty: "medium", completionCriteria: ["Strategy chosen per failure", "Consistency maintained"], hints: ["Transient ⇒ retry; unrecoverable ⇒ compensate", "Needs judgement ⇒ escalate (Day 44)"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why can't you use a single database transaction to make a multi-service workflow atomic?", answer: "A transaction only spans one database's operations; it can't roll back external side effects like a card charge, a stock reservation in another system, or a sent email. Those require compensating actions (the saga pattern) to undo, since they're already committed in other systems." },
      { type: "technical", prompt: "Why must compensating actions be idempotent?", answer: "Compensation may itself be retried (failures during rollback) or triggered after a partial earlier attempt; idempotent compensations (e.g. refund keyed so a repeat is a no-op) ensure the undo happens exactly once and doesn't cause its own duplicate effects." },
      { type: "scenario", prompt: "Your workflow charges the card, then fails to reserve stock. What does a saga do?", answer: "It runs the compensation for the completed charge step — an (idempotent) refund — rolling back the committed side effect so the customer isn't charged for an order that can't be fulfilled, restoring a consistent state." },
    ],
    deliverable: { type: "feature", title: "Saga-based workflow recovery", description: "A multi-step side-effecting workflow with per-step idempotent compensating actions applied in reverse on failure, plus retry/compensate/escalate routing by failure type." },
    completion: ["Partial failures trigger compensating undos restoring consistency.", "Compensations are idempotent.", "Retry/compensate/escalate are chosen per failure type.", ...baseCompletion],
  }),

  day({
    day: 107,
    topic: "Observability & Evaluation for Complex Agents",
    summary: "Trace, measure, and evaluate multi-step, multi-agent, memory-using systems.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 58 trace", "Day 47 eval"],
    dependsOn: [58, 47],
    objectives: [
      "Capture traces spanning workflows, sub-agents, memory, and MCP calls.",
      "Extend the eval harness to multi-step/multi-agent tasks.",
      "Measure end-to-end success, cost, latency, and where failures occur.",
      "Use traces + evals to drive platform-level improvements.",
    ],
    theory: [
      { kind: "concept", heading: "Observability at the platform level", body: "A platform (workflows + sub-agents + memory + MCP) produces deep, branching traces. You need hierarchical traces (parent run → workflow nodes → sub-agent runs → tool/MCP/memory calls) with per-node cost/latency, and evals that score end-to-end outcomes of complex tasks. Together they localise failures (which sub-agent/node/tool) and quantify quality/cost across the platform." },
      { kind: "mistakes", heading: "Platform-eval mistakes", body: "Flat traces that can't show which sub-agent failed, evals only on simple tasks (don't reflect platform complexity), ignoring cost/latency at the platform level, and not attributing failures to a specific node/tool." },
    ],
    examples: [
      { title: "Hierarchical trace (sketch)", language: "text", code: `run(parent)
 ├─ workflow:refund
 │   ├─ node:verify_order (tool, 120ms, 800 tok)
 │   ├─ node:approval (awaited)
 │   └─ node:issue_refund (MCP tool, failed -> compensated)
 └─ memory:recall (2 hits)
per-node + per-run: cost, latency, outcome; eval scores end-to-end success`, explanation: "Nested spans attribute cost/latency/failure to specific nodes/sub-agents; evals score the whole task." },
    ],
    resources: [
      res("otel", "Read spans/nested traces for hierarchical tracing."),
      res("langchain", "Read evaluating complex chains/agents.", "reference"),
      res("anthropic", "Read evaluating agentic systems.", "reference"),
    ],
    exercises: [
      { title: "Hierarchical tracing", problem: "Extend tracing to nest workflow nodes, sub-agent runs, and MCP/memory calls with per-node cost/latency/outcome.", requirements: ["Nested spans", "Per-node cost/latency/outcome", "Failure attributed to a node", "Queryable"], expectedOutput: "A trace that pinpoints which node/sub-agent/tool failed and its cost.", difficulty: "hard", completionCriteria: ["Hierarchy captured", "Failure attribution works"], hints: ["Parent/child span ids", "Map OTel span concepts"] },
      { title: "Platform eval", problem: "Build an eval set of complex multi-step tasks and measure end-to-end success, cost, and latency.", requirements: ["≥8 complex tasks", "End-to-end scoring", "Cost/latency per task", "Aggregate report"], expectedOutput: "A platform-level scorecard over complex tasks.", difficulty: "stretch", completionCriteria: ["Complex tasks scored", "Cost/latency reported"], hints: ["Reuse Day 47 harness, extend scoring", "Score the final outcome, use traces to diagnose"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why do complex agent platforms need hierarchical (nested) traces?", answer: "Because work spans workflows, sub-agents, memory, and MCP calls; a flat trace can't show which sub-component failed or where cost/latency concentrated. Nested spans attribute outcomes to specific nodes/sub-agents/tools, making deep failures diagnosable." },
      { type: "technical", prompt: "How should evaluation differ for a complex platform vs a single agent?", answer: "Eval tasks must reflect the platform's real complexity (multi-step, multi-agent), scoring end-to-end outcomes while capturing cost/latency, and using traces to attribute failures to components. Simple-task evals won't surface coordination, memory, or workflow failures." },
      { type: "scenario", prompt: "A complex task fails intermittently and you can't tell why. How do hierarchical traces help?", answer: "They show the nested execution — which workflow node, sub-agent, tool, or MCP/memory call failed or was slow on the failing runs — turning a vague 'it fails sometimes' into a specific component and condition you can fix." },
    ],
    deliverable: { type: "feature", title: "Platform observability & evaluation", description: "Hierarchical tracing across workflows/sub-agents/MCP/memory with per-node cost/latency/outcome, and an eval set of complex tasks producing a platform-level scorecard." },
    completion: ["Traces nest workflow/sub-agent/tool/MCP/memory calls with attribution.", "Complex multi-step tasks are evaluated end-to-end.", "Cost/latency are measured at the platform level.", ...baseCompletion],
  }),

  day({
    day: 108,
    topic: "Building the Agent Platform: Integration",
    summary: "Integrate memory, MCP, workflows, and approvals into one coherent agent platform.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Days 93, 96, 101, 95"],
    dependsOn: [93, 96, 101, 95],
    objectives: [
      "Assemble memory, MCP tools, workflows, and approvals behind one authenticated platform API.",
      "Ensure consistent identity, isolation, and auditing across all components.",
      "Persist and resume platform runs end to end.",
      "Expose platform runs with their state and traces.",
    ],
    theory: [
      { kind: "architecture", heading: "The platform", body: "The agent platform unifies the phase: an authenticated API runs persistent, resumable workflows/agents that use per-user memory, local and MCP tools, guardrails, and human approval, with hierarchical tracing and auditing throughout. Identity and isolation thread through every component (tools, memory, MCP, RAG). It's the Phase 2 assistant grown into a durable, extensible platform." },
      { kind: "mistakes", heading: "Integration mistakes", body: "Inconsistent identity/isolation across components (leak on one side), memory/MCP/workflows not sharing the same auth context, un-persisted platform runs (can't resume), and no unified trace across components." },
    ],
    examples: [
      { title: "Platform run (sketch)", code: `POST /v1/platform/run (auth, budget) ->
  ctx = { userId, scopes }
  load memory(ctx) -> start/resume workflow (persistent) ->
    nodes use: local tools + MCP tools + RAG + memory (all ctx-scoped) ->
    approvals pause/resume; compensation on failure ->
  persist run + hierarchical trace; return answer/actions/pending`, explanation: "One authenticated, budgeted, audited platform run wiring memory, MCP, workflows, approvals, and tracing with consistent identity." },
    ],
    resources: [
      res("langgraph", "Reference integrating memory/persistence/workflows.", "reference"),
      res("mcp", "Reference wiring MCP clients into the platform.", "reference"),
      res("anthropic", "Reference end-to-end agent platform patterns.", "reference"),
    ],
    exercises: [
      { title: "Integrate the platform", problem: "Wire memory, MCP tools, a workflow, and approvals behind one authenticated, persistent platform endpoint with consistent isolation.", requirements: ["Unified auth/identity context", "Memory + MCP + workflow + approval integrated", "Persistent/resumable runs", "Consistent isolation + auditing"], expectedOutput: "A platform run uses memory, tools (local+MCP), workflow, and approval coherently, scoped per user.", difficulty: "stretch", completionCriteria: ["Components integrated under one identity", "Runs persist/resume", "Isolation consistent"], hints: ["Thread ctx everywhere", "Reuse Day 95 persistence"] },
      { title: "Cross-component isolation test", problem: "Prove isolation holds across memory, RAG, and tools together (one user can't reach another's data through any path).", requirements: ["Tests across memory/RAG/tools", "Two users", "All paths isolated"], expectedOutput: "Tests confirm no cross-user leakage through any component.", difficulty: "hard", completionCriteria: ["Isolation holds everywhere", "Tested across components"], hints: ["Probe each component with the wrong identity", "One leak anywhere fails the test"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What must stay consistent across memory, MCP, workflows, and RAG in the platform?", answer: "Identity and isolation (and auditing): every component must operate under the same authenticated user context and enforce the same per-user scoping, so there's no path (memory recall, MCP tool, RAG retrieval) through which one user can reach another's data." },
      { type: "technical", prompt: "Why must platform runs be persistent and resumable?", answer: "Because they're long, multi-step, and include async approvals and durable workflows; persistence lets them survive restarts and resume (including after approval or failure/compensation), which is essential for a reliable platform rather than a demo." },
      { type: "scenario", prompt: "Isolation holds for RAG but a memory-recall path leaks another user's data. Why is this critical and how caught?", answer: "A leak through any single component defeats the whole platform's isolation guarantee. It's caught by cross-component isolation tests that probe memory, RAG, and tools with the wrong identity — one leak anywhere must fail the test, forcing a fix." },
    ],
    deliverable: { type: "feature", title: "Integrated agent platform", description: "An authenticated, persistent/resumable platform endpoint integrating memory, MCP tools, workflows, and approvals with consistent identity, isolation, auditing, and hierarchical tracing." },
    completion: ["Memory, MCP, workflows, and approvals are integrated under one identity.", "Platform runs persist and resume end to end.", "Cross-component isolation is proven by tests.", ...baseCompletion],
  }),

  day({
    day: 109,
    topic: "Revision & Integration: Agent Platform",
    summary: "Consolidate Phase 4 — audit the platform's safety, isolation, durability, and cost before the milestone.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Days 91–108"],
    isRevisionDay: true,
    dependsOn: [108, 107, 102],
    objectives: [
      "Audit the platform for isolation, durability, approvals, and MCP security.",
      "Refactor for coherence and reuse across components.",
      "Confirm platform evals/traces meet targets.",
      "Document the platform architecture.",
    ],
    theory: [
      { kind: "concept", heading: "Consolidating the platform", body: "The platform has the most moving parts yet — memory, MCP, workflows, approvals, tracing. Today you make them coherent and verify the hard guarantees: cross-component isolation, durable/resumable runs, exactly-once side effects, secured MCP, and approvals on destructive actions, with platform evals at target. This is the foundation for the Day 120 milestone." },
      { kind: "mistakes", heading: "Platform debt", body: "Isolation enforced inconsistently across components, non-resumable runs on some paths, an unsecured MCP server, and a flat/incomplete trace. These compound dangerously in a platform." },
    ],
    examples: [
      { title: "Platform audit checklist (excerpt)", language: "text", code: `[ ] Identity + isolation consistent across memory/RAG/MCP/tools (tested)
[ ] Runs persistent + resumable on every path (incl. approval/failure)
[ ] Side effects exactly-once (checkpoint + idempotency)
[ ] MCP server authenticated + scoped; destructive tools gated
[ ] Hierarchical traces + platform eval at target`, explanation: "A checklist turning platform consolidation into verifiable, safety-critical tasks." },
    ],
    resources: [
      res("owaspTop10", "Re-apply to the platform's larger surface.", "reference"),
      res("mcpSpec", "Re-check MCP security.", "spec"),
      res("langgraph", "Re-check durability/persistence patterns.", "reference"),
    ],
    exercises: [
      { title: "Platform audit + refactor", problem: "Run the platform checklist, fix gaps (especially isolation/durability/MCP security), and refactor for coherence.", requirements: ["Work through the checklist", "Fix isolation/durability/MCP gaps", "Refactor shared concerns", "Keep evals/tests green"], expectedOutput: "A coherent, audited platform with fixes committed.", difficulty: "hard", completionCriteria: ["Hard guarantees verified", "Coherent architecture"], hints: ["Probe isolation across every component", "Verify resume on all paths"] },
      { title: "Platform scorecard to target", problem: "Lift the weakest platform metric (success/cost/latency) to target and record before/after.", requirements: ["Pick the weak metric", "Targeted change", "Re-run platform eval", "Record delta"], expectedOutput: "The platform scorecard meets the milestone target.", difficulty: "medium", completionCriteria: ["Target met", "No regression"], hints: ["Use hierarchical traces to find the drag", "One change at a time"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is consolidation especially important for the agent platform?", answer: "It has the most interacting, safety-critical components (memory, MCP, workflows, approvals, tracing); gaps compound and interact dangerously (e.g. a leak or non-resumable path). Consolidating verifies the hard guarantees hold together before the milestone and real use depend on them." },
      { type: "technical", prompt: "Name three hard guarantees the platform audit must verify.", answer: "Cross-component isolation (no leakage via memory/RAG/MCP/tools), durability (runs persist and resume on every path incl. approval/failure) with exactly-once side effects, and MCP security (authenticated, scoped, destructive tools gated). Plus hierarchical traces and evals at target." },
      { type: "scenario", prompt: "The audit finds runs resume correctly except when paused for approval. Why fix before the milestone?", answer: "Approval-paused resumption is core to the platform's human-in-the-loop durability; if it's broken, high-impact actions either can't complete or lose state — a critical reliability/safety gap the milestone directly exercises, so it must be fixed first." },
    ],
    deliverable: { type: "documentation", title: "Phase 4 audit, refactor & platform architecture doc", description: "A completed platform audit with fixes (isolation, durability, MCP security), a coherent refactor, a platform scorecard at target, and a platform architecture diagram." },
    completion: ["The platform audit verifies isolation, durability, and MCP security.", "The platform scorecard meets the milestone target.", "A platform architecture diagram/doc exists.", ...baseCompletion],
  }),

  day({
    day: 110,
    topic: "Milestone Prep: Agent Platform Scope & Criteria",
    summary: "Define the Day 120 build with testable criteria covering MCP, state, and approval.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 109 consolidation"],
    dependsOn: [109],
    objectives: [
      "Translate the Day 120 rubric into testable acceptance criteria.",
      "Ensure criteria cover MCP integration, state management, and human approval.",
      "Encode criteria as platform eval/acceptance tests.",
      "Plan a demo showing durability, MCP, approval, and isolation.",
    ],
    theory: [
      { kind: "concept", heading: "Platform acceptance", body: "The Day 120 milestone requires MCP integration, state management, and human approval specifically. Acceptance criteria must therefore include: an MCP tool used in a run, a run that persists and resumes, an approval that pauses and completes a high-impact action, and cross-component isolation — alongside platform quality/cost metrics. Encode them as tests for an objective definition of done." },
      { kind: "mistakes", heading: "Scoping mistakes", body: "Criteria missing one of the required capabilities (MCP/state/approval), unmeasurable goals, and a demo that doesn't show durability/resume or the approval flow." },
    ],
    examples: [
      { title: "Platform acceptance criteria (excerpt)", language: "text", code: `[ ] Agent uses an MCP server tool during a run
[ ] A run persists and resumes after a simulated restart
[ ] A high-impact action pauses for approval; approve -> completes, deny -> handled
[ ] Cross-component isolation holds (memory/RAG/MCP/tools)
[ ] Platform eval: success/cost/latency at target`, explanation: "Criteria covering the rubric's required MCP, state, and approval capabilities plus quality/cost." },
    ],
    resources: [
      res("mcp", "Reference MCP acceptance for the criteria.", "reference"),
      res("langgraph", "Reference durability/approval acceptance.", "reference"),
      res("vitest", "Use for criteria-as-tests.", "reference"),
    ],
    exercises: [
      { title: "Criteria covering MCP/state/approval", problem: "Write acceptance criteria that explicitly cover MCP integration, state management, and approval, mapped to the rubric.", requirements: ["MCP + state + approval criteria", "Isolation + quality criteria", "Rubric-mapped", "Testable"], expectedOutput: "Testable criteria covering all required platform capabilities.", difficulty: "medium", completionCriteria: ["All required capabilities covered", "Testable"], hints: ["Include a resume-after-restart criterion", "Include an MCP-tool-used criterion"] },
      { title: "Criteria-as-tests + demo plan", problem: "Encode the criteria as acceptance tests and plan a demo showing durability, MCP, approval, and isolation.", requirements: ["Criteria as tests", "Demo script of the hard paths", "Readiness threshold"], expectedOutput: "A runnable readiness check and a demo plan for the platform.", difficulty: "hard", completionCriteria: ["Tests mirror criteria", "Demo covers required capabilities"], hints: ["Reuse Day 107 platform eval", "Script a restart + an approval"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Which three capabilities must the Day 120 criteria specifically cover, per the rubric?", answer: "MCP integration (the agent uses an MCP server tool), state management (runs persist and resume), and human approval (high-impact actions pause for and complete on approval) — plus isolation and platform quality/cost as supporting criteria." },
      { type: "technical", prompt: "How would you make 'runs are durable' a testable acceptance criterion?", answer: "Phrase it as a test: start a multi-step run, simulate a process restart mid-run, and assert the run resumes from its persisted state and completes correctly (including an approval-paused case) — turning durability into a concrete pass/fail check." },
      { type: "scenario", prompt: "Your draft criteria cover state and approval but forget MCP. Why is that a problem for this milestone?", answer: "MCP integration is an explicit rubric requirement; omitting it means the milestone could 'pass' your criteria while failing the actual rubric. Criteria must map to every required capability, so MCP usage must be an explicit, tested criterion." },
    ],
    deliverable: { type: "documentation", title: "Platform scope, criteria & demo plan", description: "Testable acceptance criteria covering MCP, state, approval, and isolation, mapped to the rubric, encoded as tests, with a demo plan covering the required capabilities." },
    completion: ["Criteria explicitly cover MCP, state, and approval.", "Criteria are encoded as tests and rubric-mapped.", "A demo plan covers durability, MCP, approval, and isolation.", ...baseCompletion],
  }),

  day({
    day: 111,
    topic: "Milestone Build I: Platform Core (MCP + State)",
    summary: "Build the platform's MCP integration and durable state to pass those acceptance criteria.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 110 scope"],
    dependsOn: [110, 100, 101, 95],
    objectives: [
      "Finalise the MCP server/client integration used by the platform.",
      "Make runs durably persist and resume (restart-safe).",
      "Pass the MCP and state acceptance criteria as tests.",
      "Commit incrementally against criteria.",
    ],
    theory: [
      { kind: "concept", heading: "Build the hard capabilities first", body: "MCP integration and durable state are the platform's distinguishing, higher-risk capabilities, so build and verify them first (against their acceptance tests) before approval polish and demo prep. A platform whose runs survive restarts and whose agent uses MCP tools is most of the milestone." },
      { kind: "mistakes", heading: "Build mistakes", body: "Faking MCP (a local tool pretending to be MCP), persisting state but not actually resuming correctly, and leaving these risky parts until the end." },
    ],
    examples: [
      { title: "Criterion-driven increment", language: "text", code: `criterion: "agent uses an MCP server tool in a run" ->
  run the MCP server, adapt its tools into the registry, exercise one in a run,
  assert the trace shows the MCP tool call -> commit.
criterion: "run resumes after restart" -> persist per step, kill+restart, resume, assert completion.`, explanation: "Each increment makes a required capability's acceptance test pass end-to-end, then is committed." },
    ],
    resources: [
      res("mcp", "Reference while finalising MCP integration.", "reference"),
      res("langgraph", "Reference durable state/resume.", "reference"),
      res("vitest", "Run the MCP/state acceptance tests.", "reference"),
    ],
    exercises: [
      { title: "Pass MCP + state criteria", problem: "Integrate MCP into the platform and make runs durably resumable until those acceptance tests pass.", requirements: ["Real MCP server+client in the platform", "Durable persist + resume after restart", "MCP + state acceptance tests pass", "Incremental commits"], expectedOutput: "The platform uses MCP tools and resumes runs after a restart, verified by tests.", difficulty: "stretch", completionCriteria: ["MCP + state tests green", "Resume proven"], hints: ["Don't fake MCP", "Test a real kill+restart"] },
      { title: "Trace verification", problem: "Verify the hierarchical trace shows the MCP tool call and the resume boundary.", requirements: ["MCP call visible in trace", "Resume reflected in trace/state", "Readable"], expectedOutput: "Traces evidence MCP usage and resumption.", difficulty: "medium", completionCriteria: ["MCP call traced", "Resume evidenced"], hints: ["Reuse Day 107 tracing", "Mark the resume point"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why build MCP integration and durable state before approval polish and demo prep?", answer: "They're the platform's highest-risk, distinguishing capabilities; verifying them first (against acceptance tests) de-risks the milestone. Leaving risky integration until the end invites last-minute failures with no time to recover." },
      { type: "technical", prompt: "How do you prove durable resume, not just persistence?", answer: "Start a run, actually interrupt it (kill/restart the process) mid-run, then resume from persisted state and assert it completes correctly — proving resumption works, not merely that state was written. Include an approval-paused case." },
      { type: "scenario", prompt: "You're tempted to 'simulate' MCP with a local tool to save time. Why is that a problem for this milestone?", answer: "MCP integration is a real rubric requirement; a local tool pretending to be MCP doesn't demonstrate the protocol (connection, discovery, invocation, transport). The milestone must show genuine MCP usage, so the integration must be real and traced." },
    ],
    deliverable: { type: "feature", title: "Platform core (build I): MCP + durable state", description: "Genuine MCP integration used in platform runs and durable, restart-resumable state, passing the MCP and state acceptance tests, evidenced in the trace, in incremental commits." },
    completion: ["The platform uses real MCP tools in a run (traced).", "Runs durably resume after a restart (proven).", "MCP and state acceptance tests pass.", ...baseCompletion],
  }),

  day({
    day: 112,
    topic: "Milestone Build II: Approval, Isolation & Polish",
    summary: "Complete the platform with approval, cross-component isolation, and the full acceptance run, then self-grade.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 111 core build"],
    dependsOn: [111, 44, 108],
    objectives: [
      "Make the human-approval and isolation acceptance criteria pass.",
      "Run the full platform acceptance/eval suite.",
      "Verify durability + MCP + approval + isolation together.",
      "Produce the demo and a self-graded rubric with gaps.",
    ],
    theory: [
      { kind: "concept", heading: "Completing the platform", body: "With MCP and state done, complete the human-approval flow (pause a high-impact action, resume on approve, handle deny) and verify cross-component isolation, then run the full acceptance suite so all required capabilities pass together under the demo scenario. Finish with an honest self-grade feeding Phase 5/6." },
      { kind: "mistakes", heading: "Finishing mistakes", body: "Approval that doesn't survive a restart (breaks durability+approval together), isolation verified per-component but not together, skipping the full suite, and an over-generous self-grade." },
    ],
    examples: [
      { title: "Combined acceptance (excerpt)", language: "text", code: `[ ] High-impact action pauses for approval, survives restart, resumes on approve, deny handled
[ ] Isolation holds across memory/RAG/MCP/tools together
[ ] MCP + state + approval all pass in one end-to-end scenario
[ ] Platform eval at target (success/cost/latency)`, explanation: "The required capabilities verified together, including the durability+approval interaction." },
    ],
    resources: [
      res("langgraph", "Reference approval + durability together.", "reference"),
      res("owaspTop10", "Final isolation pass.", "reference"),
      res("vitest", "Run the full acceptance suite.", "reference"),
    ],
    exercises: [
      { title: "Pass approval + isolation, run full suite", problem: "Complete approval and verify isolation, then run the entire acceptance/eval suite to green.", requirements: ["Approval pause/resume (restart-safe)", "Deny path handled", "Cross-component isolation", "Full suite green"], expectedOutput: "All platform acceptance criteria pass together end-to-end.", difficulty: "stretch", completionCriteria: ["Approval+durability together", "Isolation holds", "Suite green"], hints: ["Test approval across a restart", "Probe isolation across all components"] },
      { title: "Demo + self-grade", problem: "Deliver a demo covering MCP, durability/resume, approval, and isolation; self-grade with a gap list.", requirements: ["Demo of the required capabilities", "Self-scored rubric", "Prioritised gaps"], expectedOutput: "A demo artifact and honest self-assessment for Phase 5/6.", difficulty: "medium", completionCriteria: ["Required capabilities demoed", "Honest self-grade"], hints: ["Show a restart during an approval", "Be candid on weak areas"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why specifically test the interaction of approval and durability together?", answer: "Human approval is asynchronous and may span restarts; if a run paused for approval can't survive a restart and resume on approval, the platform's human-in-the-loop durability is broken. Testing them together ensures the realistic, high-value path actually works." },
      { type: "technical", prompt: "Why verify isolation across components together rather than one at a time?", answer: "A real run uses memory, RAG, MCP, and tools in combination; isolation must hold through every path simultaneously. Per-component checks can miss a leak that only appears when components interact under one run, so combined verification is required." },
      { type: "scenario", prompt: "Everything passes individually but the full end-to-end scenario fails intermittently. How do you proceed?", answer: "Use the hierarchical traces to find which component/node fails in the end-to-end runs, reproduce it, fix the integration issue, and re-run the full suite — individual passes don't guarantee the integrated path, which is what the milestone and users exercise." },
    ],
    deliverable: { type: "feature", title: "Complete agent platform (build II) + demo", description: "The platform passes all acceptance criteria together — MCP, durable resumable state, restart-safe human approval, and cross-component isolation — with a demo and an honest self-graded rubric." },
    completion: ["Approval (restart-safe) and isolation criteria pass.", "MCP + state + approval + isolation verified together end-to-end.", "A demo and honest self-assessment with gaps are recorded.", ...baseCompletion],
  }),

  day({
    day: 113,
    topic: "Agent Platform Across the Three Career Lenses",
    summary: "Frame the platform for AI app, AI agent, and Shopify+AI roles and generalise it.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 112 platform"],
    dependsOn: [112],
    objectives: [
      "Articulate the platform's value for each career direction.",
      "Explain the hard engineering (durability, MCP, approval, isolation) credibly.",
      "Describe how the platform generalises across domains.",
      "Write portfolio talking points emphasising reliability and standards.",
    ],
    theory: [
      { kind: "concept", heading: "A platform is strong evidence", body: "A durable, MCP-integrated, human-in-the-loop agent platform is senior-level evidence: as an AI app it's a reliable, extensible service; as agent work it shows architecture, durability, and standards (MCP); as Shopify+AI it's ready to orchestrate real commerce actions. The differentiators are the hard guarantees — durability, isolation, approval — most demos lack." },
      { kind: "applications", heading: "Generalising the platform", body: "The platform (memory + tools/MCP + workflows + approval + tracing) is domain-agnostic infrastructure; swap the tools/MCP servers and workflows to retarget it (support ops, data workflows, internal automation). The reusable core is the orchestration/durability/observability; the domain supplies tools and rules." },
    ],
    examples: [
      { title: "Reliability-forward talking point", language: "text", code: `"The platform runs durable, resumable workflows: state is checkpointed, side effects are
exactly-once via idempotency + compensation, high-impact actions require human approval
that survives restarts, and it integrates external tools over MCP. I verified durability,
MCP usage, approval, and cross-component isolation with an acceptance suite and traces."`, explanation: "Leads with the hard guarantees and how they're verified — senior-level signal." },
    ],
    resources: [
      res("mcp", "Reference MCP as a standards signal.", "reference"),
      res("shopifyApps", "Frame the commerce-platform lens.", "reference"),
      res("langgraph", "Reference durable-agent vocabulary.", "reference"),
    ],
    exercises: [
      { title: "Three framings", problem: "Write a 150-word framing of the platform for each career lens, emphasising the hard guarantees.", requirements: ["3 role-tailored framings", "Durability/MCP/approval/isolation emphasised", "Decisions, not just features"], expectedOutput: "Three tailored, reliability-forward descriptions.", difficulty: "medium", completionCriteria: ["Role fit", "Guarantees emphasised"], hints: ["App: reliability/extensibility", "Agent: architecture/standards; Shopify: commerce orchestration"] },
      { title: "Generalise + reuse", problem: "Describe retargeting the platform to a new domain and identify the reusable core vs domain layer.", requirements: ["New domain mapping", "Reusable core vs domain layer", "What stays/changes"], expectedOutput: "A clear generalisation of the platform.", difficulty: "medium", completionCriteria: ["Reusable core identified", "Domain layer identified"], hints: ["Orchestration/durability/observability reusable", "Tools/MCP/workflows domain-specific"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What makes the agent platform stand out as portfolio evidence?", answer: "The hard guarantees most demos lack: durable, resumable runs with exactly-once effects, human approval that survives restarts, MCP (standards-based) integration, and verified cross-component isolation — all evidenced by an acceptance suite and traces. It signals production-minded, senior-level engineering." },
      { type: "technical", prompt: "What is the reusable core of the platform versus the domain-specific part?", answer: "Reusable: the orchestration/workflow engine, durability/checkpointing, approval mechanism, memory system, MCP integration, and observability. Domain-specific: the particular tools/MCP servers, workflows, and business rules. Swapping the latter retargets the platform." },
      { type: "scenario", prompt: "An interviewer asks how your platform is more than a chatbot. Give a strong answer.", answer: "It's a durable agent platform: it runs checkpointed, resumable workflows with exactly-once side effects and saga-style compensation, pauses high-impact actions for human approval (surviving restarts), integrates external capabilities over MCP, enforces per-user isolation across memory/RAG/tools, and is observable and evaluated — a reliability-focused system, not a stateless chat." },
    ],
    deliverable: { type: "documentation", title: "Portfolio framing of the platform", description: "Three role-tailored, reliability-forward framings of the platform and a generalisation identifying the reusable core vs domain layer." },
    completion: ["The platform is framed for all three career lenses.", "The hard guarantees are articulated credibly.", "The reusable core vs domain layer is identified.", ...baseCompletion],
  }),

  day({
    day: 114,
    topic: "Advanced Agent Patterns & Current Practice",
    summary: "Survey current agent techniques beyond the core and know when they apply.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Days 91–108"],
    dependsOn: [105, 106],
    objectives: [
      "Survey patterns like tool-result caching, speculative execution, and structured scratchpads.",
      "Evaluate new techniques critically against your measured baseline.",
      "Avoid cargo-culting trends without evidence.",
      "Decide which advanced patterns (if any) to adopt.",
    ],
    theory: [
      { kind: "concept", heading: "Staying current without chasing hype", body: "The agent field moves fast; new patterns appear constantly (structured scratchpads, tool-result caching, speculative/parallel execution, planner variants). The skill is evaluating them against your measured baseline: does this pattern improve success/cost/latency on your evals? Adopt what helps, ignore what doesn't — evidence over novelty." },
      { kind: "mistakes", heading: "Trend-chasing mistakes", body: "Adopting patterns because they're popular (not because they measurably help), rewriting a working platform for a marginal technique, and evaluating new patterns without a baseline to compare against." },
    ],
    examples: [
      { title: "Evaluate a pattern", language: "text", code: `candidate: "cache tool results within a run"
hypothesis: reduces redundant calls -> lower cost/latency
test: enable it, run platform eval, compare cost/latency/success to baseline
decide: adopt only if it improves metrics without hurting correctness`, explanation: "Treat every new technique as a hypothesis tested against your eval baseline — not a mandate." },
    ],
    resources: [
      res("anthropic", "Read current agent engineering guidance/patterns.", "reference"),
      res("langgraph", "Survey newer orchestration patterns.", "reference"),
      res("react", "Keep the foundational pattern as a baseline.", "reference"),
    ],
    exercises: [
      { title: "Evaluate an advanced pattern", problem: "Pick one advanced pattern, implement it as an experiment, and evaluate it against your platform baseline.", requirements: ["Choose one pattern", "Implement as a toggle/experiment", "Evaluate vs baseline", "Adopt/reject with reasons"], expectedOutput: "A data-backed decision to adopt or reject the pattern.", difficulty: "hard", completionCriteria: ["Fair comparison", "Evidence-based decision"], hints: ["Keep it a toggle", "Compare cost/latency/success"] },
      { title: "Critical reading", problem: "Critically summarise a current agent technique: its claim, when it helps, its costs, and how you'd verify it.", requirements: ["Summarise the claim", "When it applies", "Costs/risks", "A verification plan"], expectedOutput: "A critical, verification-oriented summary (not a sales pitch).", difficulty: "medium", completionCriteria: ["Balanced", "Includes verification"], hints: ["Note the conditions where it helps", "Be skeptical of unmeasured claims"] },
    ],
    questions: [
      { type: "conceptual", prompt: "How should you decide whether to adopt a new agent pattern?", answer: "Treat it as a hypothesis and test it against your measured baseline: implement it as an experiment and compare success/cost/latency on your evals. Adopt only if it measurably helps without hurting correctness — evidence over popularity." },
      { type: "technical", prompt: "Why is a measured baseline a prerequisite for evaluating new techniques?", answer: "Without a baseline (your current success/cost/latency on a fixed eval set), you can't tell whether a new pattern actually improves things or just changes them. The baseline makes adoption decisions objective rather than driven by novelty." },
      { type: "scenario", prompt: "A popular new agent framework promises big gains. How do you respond professionally?", answer: "Evaluate it against your baseline on your own tasks before adopting: prototype the claimed benefit, measure success/cost/latency vs current, and weigh the migration cost. Adopt only if the evidence justifies it — don't rewrite a working, verified platform on a promise." },
    ],
    deliverable: { type: "documentation", title: "Advanced-pattern evaluation", description: "A hands-on experiment evaluating one advanced agent pattern against your platform baseline with an adopt/reject decision, plus a critical summary of a current technique." },
    completion: ["One advanced pattern is evaluated against your baseline.", "The adopt/reject decision is evidence-based.", "You can critique techniques without cargo-culting.", ...baseCompletion],
  }),

  day({
    day: 115,
    topic: "Platform Reliability & Load Behaviour",
    summary: "Understand how the platform behaves under concurrency and failure, and harden it.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 97 durability", "Day 95 state"],
    dependsOn: [97, 108],
    objectives: [
      "Reason about concurrent runs sharing state/stores safely.",
      "Handle backpressure, queuing, and resource limits.",
      "Ensure durability/compensation hold under concurrent failures.",
      "Add basic resilience (timeouts, circuit breaking) around dependencies.",
    ],
    theory: [
      { kind: "concept", heading: "Concurrency and backpressure", body: "In production, many platform runs execute concurrently, sharing databases, vector stores, and external/MCP services. You must avoid race conditions on shared state (use transactions/locks), apply backpressure (queue/limit concurrent runs and per-dependency concurrency) to prevent overload, and bound resource use. Durability and compensation must remain correct even when failures happen concurrently." },
      { kind: "concept", heading: "Dependency resilience", body: "External dependencies (LLM, MCP servers, DB) fail or slow down. Timeouts, bounded retries (Day 24), and circuit breakers (stop calling a failing dependency for a cooldown) prevent one slow dependency from cascading into platform-wide failure. Fail fast and degrade gracefully." },
    ],
    examples: [
      { title: "Circuit breaker + concurrency limit (sketch)", language: "text", code: `breaker(mcpServer): if recent failures > threshold -> open (fail fast) for cooldown, then half-open probe
concurrency: limit active runs + per-dependency in-flight calls (queue the rest)
shared state: update via transactions/locks to avoid races across concurrent runs`, explanation: "Breakers stop cascading failures; concurrency limits prevent overload; transactions keep shared state consistent under load." },
    ],
    resources: [
      res("redis", "Read queues/locks for concurrency control.", "reference"),
      res("node", "Review timeouts/AbortController.", "reference"),
      res("otel", "Reference metrics for load behaviour.", "reference"),
    ],
    exercises: [
      { title: "Concurrency + backpressure", problem: "Add a concurrency limit/queue for platform runs and per-dependency limits, and verify behaviour under simulated load.", requirements: ["Limit concurrent runs", "Per-dependency in-flight limit", "Queue overflow", "Observe under load"], expectedOutput: "Under load, the platform stays responsive and bounded rather than overloading.", difficulty: "stretch", completionCriteria: ["Limits enforced", "Stable under load"], hints: ["A simple in-memory/redis queue works", "Cap concurrent LLM/MCP calls"] },
      { title: "Circuit breaker", problem: "Add a circuit breaker around an external/MCP dependency and show it fails fast and recovers.", requirements: ["Breaker opens on repeated failures", "Fails fast while open", "Half-open probe recovers"], expectedOutput: "A failing dependency is isolated and the platform degrades gracefully.", difficulty: "medium", completionCriteria: ["Breaker opens/closes correctly", "No cascade"], hints: ["Track recent failure rate", "Cooldown then probe"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is backpressure/concurrency limiting important for an agent platform?", answer: "Many runs execute concurrently against shared, rate-limited dependencies (LLM, MCP, DB); without limits/queuing, load spikes overload dependencies and the platform, causing cascading failures. Backpressure keeps resource use bounded and the platform responsive under load." },
      { type: "technical", prompt: "What does a circuit breaker do and why?", answer: "It monitors a dependency's failures; when they exceed a threshold it 'opens' and fails fast (stops calling it) for a cooldown, then probes (half-open) to see if it recovered. This prevents a slow/failing dependency from cascading into platform-wide slowdowns and wasted retries." },
      { type: "scenario", prompt: "One MCP server becomes very slow and your whole platform's latency spikes. Which mechanisms prevent this?", answer: "Timeouts on calls to that server, a circuit breaker that opens after repeated slow/failed calls (failing fast instead of waiting), and per-dependency concurrency limits — isolating the slow dependency so it can't drag down all runs." },
    ],
    deliverable: { type: "feature", title: "Load-resilient platform", description: "Concurrency limiting/queuing and per-dependency limits for platform runs, plus timeouts and a circuit breaker around external/MCP dependencies, verified under simulated load/failure." },
    completion: ["The platform bounds concurrency and stays stable under load.", "A circuit breaker isolates failing dependencies.", "Shared state stays consistent under concurrent runs.", ...baseCompletion],
  }),

  day({
    day: 116,
    topic: "Platform Hardening & Final Evaluation",
    summary: "Final security, durability, and evaluation pass before the Day 120 capstone.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Days 108, 112, 115"],
    dependsOn: [112, 115, 107],
    objectives: [
      "Run a combined security + durability + reliability + evaluation pass.",
      "Confirm all required capabilities and guarantees hold together under load.",
      "Fix remaining gaps and freeze a known-good baseline.",
      "Produce a one-command platform acceptance check.",
    ],
    theory: [
      { kind: "concept", heading: "Hardening the platform", body: "Before the capstone, verify the full set together: isolation, MCP security, durability/exactly-once, approval-under-restart, load resilience, and the eval scorecard — ideally under some concurrency. Fix remaining gaps, freeze a tagged baseline, and provide a single command that runs the whole acceptance so regressions are caught." },
      { kind: "mistakes", heading: "Pre-capstone gaps", body: "Verifying guarantees in isolation (not under load/together), a regressed scorecard, no frozen baseline, and no one-command acceptance so late changes break silently." },
    ],
    examples: [
      { title: "Combined hardening run (excerpt)", language: "text", code: `[ ] Full platform eval at target (held-out) under some concurrency
[ ] Isolation + MCP security + durability + approval-under-restart all pass
[ ] Load resilience (limits + breaker) verified
[ ] One-command acceptance script; baseline tagged in git`, explanation: "All guarantees verified together under load, with a frozen baseline and a one-command check." },
    ],
    resources: [
      res("owaspTop10", "Final security pass.", "reference"),
      res("vitest", "Run the combined suite.", "reference"),
      res("otel", "Verify observability under load.", "reference"),
    ],
    exercises: [
      { title: "Combined hardening pass", problem: "Run security + durability + reliability + eval together (under some concurrency), fix gaps, and freeze a baseline.", requirements: ["Run all suites together", "Under some concurrency", "Fix gaps", "Tag a baseline"], expectedOutput: "All guarantees pass together on a frozen baseline.", difficulty: "hard", completionCriteria: ["All green together", "Baseline tagged"], hints: ["Run some tests concurrently", "git tag the baseline"] },
      { title: "One-command acceptance", problem: "Provide a single command that runs the full platform acceptance and fails on any regression.", requirements: ["One command runs everything", "Non-zero on failure", "Documented"], expectedOutput: "A single command verifies the whole platform.", difficulty: "medium", completionCriteria: ["One-command full check", "Fails on regression"], hints: ["Combine eval + tests", "Document it in the README"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why verify the platform's guarantees together and under concurrency before the capstone?", answer: "Because they interact and the platform runs concurrently in reality; a guarantee verified alone (or single-threaded) can break under load or when combined (e.g. a race corrupting shared state, or a breaker interacting with durability). Combined, concurrent verification reflects real conditions the capstone and users face." },
      { type: "technical", prompt: "What's the value of a one-command acceptance check at this stage?", answer: "It makes the platform's full correctness reproducible and regression-proof: any change can be validated with one command that fails on any broken guarantee, protecting the verified state through the capstone build." },
      { type: "scenario", prompt: "Guarantees pass single-threaded but a race corrupts shared run state under concurrency. Why fix now and how found?", answer: "Concurrency is how the platform actually runs; a race corrupting state is a serious reliability/data-integrity bug. It's found by running the acceptance suite with concurrent runs; fix with transactions/locks on shared state, then re-verify under load before freezing the baseline." },
    ],
    deliverable: { type: "tests", title: "Hardened platform + frozen baseline", description: "A combined security/durability/reliability/eval pass under concurrency with all guarantees green together, a one-command acceptance check, and a tagged known-good baseline." },
    completion: ["All guarantees pass together, including under some concurrency.", "A one-command acceptance check exists.", "A known-good baseline is tagged.", ...baseCompletion],
  }),

  day({
    day: 117,
    topic: "Milestone Assembly & Demo Preparation",
    summary: "Assemble the final platform, documentation, and demo against the Day 120 rubric.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 116 hardening"],
    dependsOn: [116],
    objectives: [
      "Assemble the platform, README, and architecture doc to the rubric.",
      "Prepare a demo covering MCP, durability/resume, approval, and isolation.",
      "Dry-run the demo and the one-command acceptance.",
      "Finalise evidence for each required capability.",
    ],
    theory: [
      { kind: "concept", heading: "Assembly and evidence", body: "The milestone is judged on a working, reliable, documented platform demonstrating MCP, state management, and human approval. Assemble the running platform, a README with architecture and the hard-guarantee rationale, and evidence (traces, acceptance results) for each required capability. A dry run surfaces gaps before the real demo." },
      { kind: "applications", heading: "Demo the hard parts", body: "For this milestone the compelling demo moments are the hard guarantees: an MCP tool call, a run resuming after a restart, an approval pausing and completing a high-impact action, and an isolation check. These are what distinguish the platform — show them explicitly." },
    ],
    examples: [
      { title: "README outline", language: "text", code: `## Architecture (diagram): API -> persistent workflow -> memory + local/MCP tools + approval -> trace
## Durability: checkpointing, exactly-once (idempotency + compensation)
## MCP: server/client, security/scoping
## Approval: pause/resume (restart-safe); Isolation: cross-component
## Evaluation: platform scorecard; Running & demo: setup + demo script`, explanation: "The README foregrounds the required capabilities and the hard-guarantee rationale." },
    ],
    resources: [
      res("mcp", "Reference MCP for the README.", "reference"),
      res("langgraph", "Reference durability vocabulary.", "reference"),
      res("twelveFactor", "Reference clean run docs.", "reference"),
    ],
    exercises: [
      { title: "Assemble + document", problem: "Finalise the platform, write the README/architecture doc, and compile evidence for MCP, state, approval, and isolation.", requirements: ["Running platform to the rubric", "README: architecture + guarantees", "Evidence per required capability", "Setup/run instructions"], expectedOutput: "A documented, runnable platform with per-capability evidence.", difficulty: "hard", completionCriteria: ["README complete", "Evidence clear per capability"], hints: ["Lead with the diagram", "Attach traces/acceptance results"] },
      { title: "Demo dry run", problem: "Dry-run the demo (MCP, resume, approval, isolation) and the one-command acceptance; fix anything that surfaces.", requirements: ["Full demo rehearsal", "Run acceptance", "Fix gaps"], expectedOutput: "A smooth demo and green acceptance ahead of Day 120.", difficulty: "medium", completionCriteria: ["Demo rehearsed", "Acceptance green"], hints: ["Time the demo", "Show a restart during an approval"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Which demo moments best distinguish this platform?", answer: "The hard guarantees: a genuine MCP tool call, a run resuming after a restart, a high-impact action pausing for and completing on human approval (ideally surviving a restart), and a cross-component isolation check. These show reliability and standards most demos lack." },
      { type: "technical", prompt: "What evidence should accompany each required capability in the README?", answer: "For MCP: a traced MCP tool call; for state: a demonstrated resume-after-restart; for approval: the pause/approve/deny flow (restart-safe); for isolation: a passing cross-component isolation test — plus the platform eval scorecard and how to reproduce it." },
      { type: "scenario", prompt: "The dry run shows the approval demo fails to resume after a restart. What do you do before Day 120?", answer: "Fix it immediately — approval-under-restart is a core required capability and demo highlight. Trace the resume path, correct the persistence/resume of approval-paused runs, re-run the acceptance to green, and re-rehearse the demo." },
    ],
    deliverable: { type: "documentation", title: "Platform assembly, README & demo", description: "The assembled platform with a README/architecture doc, per-capability evidence (MCP, state, approval, isolation), a rehearsed demo, and green acceptance — ready for Day 120." },
    completion: ["The platform, README, and per-capability evidence are complete.", "The demo is rehearsed and acceptance is green.", "Any gaps found in dry run are fixed.", ...baseCompletion],
  }),

  day({
    day: 118,
    topic: "Reliability & Incident Readiness for Agent Platforms",
    summary: "Prepare to operate the platform: detect, diagnose, and respond to incidents.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 115 load", "Day 107 observability"],
    dependsOn: [115, 107],
    objectives: [
      "Define key platform signals (error rate, latency, cost, approval backlog) and alerts.",
      "Create a runbook for common failure modes.",
      "Practise diagnosing an incident from traces/metrics.",
      "Plan safe mitigations (circuit break, disable a tool, drain).",
    ],
    theory: [
      { kind: "concept", heading: "Operating a platform", body: "A platform that acts needs operational readiness: signals that reveal health (error/latency/cost, stuck runs, approval backlog), alerts on thresholds, and runbooks mapping symptoms to diagnosis and mitigation. When something breaks you want to diagnose from traces/metrics fast and mitigate safely (open a breaker, disable a misbehaving tool/MCP server, pause new runs) without data loss." },
      { kind: "mistakes", heading: "Ops gaps", body: "No alerting (find out from users), no runbook (panic debugging), no safe mitigation (can only turn everything off), and no way to pause/drain runs cleanly." },
    ],
    examples: [
      { title: "Signals + runbook entry (sketch)", language: "text", code: `signals: error_rate, p95_latency, cost/hr, stuck_runs, approval_backlog
alert: error_rate > X for 5m
runbook[tool_failing]: trace -> identify tool/MCP server -> open breaker/disable tool
  -> notify -> runs degrade gracefully (not crash) -> re-enable after fix`, explanation: "Signals + alerts + a symptom→mitigation runbook turn incidents into controlled responses." },
    ],
    resources: [
      res("otel", "Read metrics/alerting concepts.", "reference"),
      res("twelveFactor", "Reference ops-friendly design (logs, disposability).", "reference"),
      res("redis", "Reference draining/queues for safe mitigation.", "reference"),
    ],
    exercises: [
      { title: "Signals, alerts & runbook", problem: "Define platform signals and alert thresholds, and write a runbook for 3 failure modes.", requirements: ["Key signals defined", "Alert thresholds", "Runbook for ≥3 failures (symptom→diagnosis→mitigation)"], expectedOutput: "A monitoring + runbook document for the platform.", difficulty: "hard", completionCriteria: ["Signals + alerts defined", "Runbook actionable"], hints: ["Include approval backlog + stuck runs", "Map symptoms to safe mitigations"] },
      { title: "Incident drill", problem: "Inject a failure (e.g. a tool erroring), diagnose it from traces/metrics, and apply a safe mitigation.", requirements: ["Inject a realistic failure", "Diagnose from observability", "Apply a safe mitigation (breaker/disable/drain)", "Confirm graceful degradation"], expectedOutput: "A simulated incident diagnosed and mitigated without data loss.", difficulty: "medium", completionCriteria: ["Diagnosed from traces/metrics", "Safe mitigation applied"], hints: ["Reuse Day 115 breaker", "Drain rather than kill runs"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why does an action-taking agent platform need runbooks and safe mitigations specifically?", answer: "Because failures can affect real state/actions and users; you need to respond fast and safely — diagnose from observability and mitigate (breaker, disable a tool, drain runs) without data loss or killing in-flight work. Ad-hoc panic debugging risks making an incident worse." },
      { type: "technical", prompt: "Name platform-specific signals worth alerting on beyond error rate and latency.", answer: "Cost per hour (runaway spend), stuck/stalled runs (durability issues), and approval backlog (humans not keeping up, blocking high-impact actions). These reflect agent-platform-specific failure modes that generic web metrics miss." },
      { type: "scenario", prompt: "An MCP server starts erroring and runs using it are failing. What's a safe mitigation?", answer: "Open the circuit breaker / disable that MCP tool so affected runs degrade gracefully (fail fast or route around it) instead of hanging/failing hard, notify per the runbook, fix the server, then re-enable — rather than shutting the whole platform down." },
    ],
    deliverable: { type: "documentation", title: "Platform ops: signals, alerts & runbook", description: "Defined platform signals/alerts and a runbook for key failure modes, validated by an incident drill (diagnose from observability, apply a safe mitigation without data loss)." },
    completion: ["Key signals and alert thresholds are defined.", "A runbook maps symptoms to safe mitigations.", "An incident drill was diagnosed and mitigated cleanly.", ...baseCompletion],
  }),

  day({
    day: 119,
    topic: "Final Platform Verification & Capstone Readiness",
    summary: "Last check: all capabilities, guarantees, and docs verified; ready to present.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Days 116, 117, 118"],
    dependsOn: [116, 117, 118],
    objectives: [
      "Run the full acceptance once more and confirm green.",
      "Confirm MCP, state, approval, isolation, and ops readiness.",
      "Finalise documentation and the demo script.",
      "Prepare an honest self-assessment template for Day 120.",
    ],
    theory: [
      { kind: "concept", heading: "Readiness check", body: "The day before the capstone is for verification, not new features: run the one-command acceptance, confirm each required capability and guarantee, re-rehearse the demo, and finalise docs. Resist adding scope now — stabilise. Prepare the self-assessment template so Day 120's grading is honest and quick." },
      { kind: "mistakes", heading: "Readiness mistakes", body: "Adding features the day before (destabilising), skipping the final acceptance run, and an unrehearsed demo. Late scope creep is the classic way to arrive at a milestone with something broken." },
    ],
    examples: [
      { title: "Readiness checklist (excerpt)", language: "text", code: `[ ] One-command acceptance: green
[ ] MCP + state + approval + isolation demoable
[ ] Ops: signals/runbook in place
[ ] README + architecture + evidence complete
[ ] Self-assessment template ready; NO new scope today`, explanation: "A stabilise-and-verify checklist — the right use of the day before a capstone." },
    ],
    resources: [
      res("vitest", "Run the final acceptance.", "reference"),
      res("mcp", "Final MCP check.", "reference"),
      res("twelveFactor", "Final run-doc check.", "reference"),
    ],
    exercises: [
      { title: "Final verification", problem: "Run the full acceptance, confirm all required capabilities/guarantees, and freeze everything for the capstone.", requirements: ["Acceptance green", "Each capability confirmed", "Docs/demo finalised", "No new scope"], expectedOutput: "A verified, frozen platform ready to present.", difficulty: "medium", completionCriteria: ["All green + confirmed", "Frozen"], hints: ["Stabilise, don't extend", "Re-run everything"] },
      { title: "Self-assessment template", problem: "Prepare a rubric-aligned self-assessment template with space for scores and gaps.", requirements: ["Rubric-aligned", "Score + evidence per criterion", "Gap list section"], expectedOutput: "A ready self-assessment template for Day 120.", difficulty: "easy", completionCriteria: ["Rubric-aligned", "Gap section present"], hints: ["One row per rubric item", "Leave room for honest gaps"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why avoid adding features the day before a milestone?", answer: "New scope destabilises a verified system with no time to re-verify, which is the classic way to arrive at a milestone with something broken. The day before is for stabilising, final verification, and rehearsal — not new risk." },
      { type: "technical", prompt: "What should the final verification confirm?", answer: "That the one-command acceptance is green and each required capability/guarantee (MCP, durable state/resume, approval incl. restart-safe, cross-component isolation) and ops readiness are in place, with docs and demo finalised — the whole system verified as a frozen, presentable state." },
      { type: "scenario", prompt: "You're tempted to add one more tool the night before the capstone. What's the disciplined choice?", answer: "Don't — freeze scope. Adding a tool risks breaking the verified platform with no time to re-verify. Note it as a post-milestone improvement, keep the system stable, and focus on verification and demo rehearsal." },
    ],
    deliverable: { type: "documentation", title: "Capstone readiness verification", description: "A final green acceptance run, confirmation of all required capabilities/guarantees and ops readiness, finalised docs/demo, and a rubric-aligned self-assessment template — scope frozen." },
    completion: ["The full acceptance is green and all capabilities confirmed.", "Docs and demo are finalised; scope is frozen.", "A self-assessment template is ready for Day 120.", ...baseCompletion],
  }),

  day({
    day: 120,
    topic: "MILESTONE: AI Agent Platform with MCP, State Management & Human Approval",
    summary: "Deliver and demonstrate a durable, MCP-integrated, human-in-the-loop agent platform — the Phase 4 capstone.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["All of Phase 4"],
    dependsOn: [108, 111, 112],
    objectives: [
      "Deliver the platform meeting the Day 120 rubric end to end.",
      "Demonstrate MCP integration, durable state management, and human approval.",
      "Show cross-component isolation, reliability, and platform-level evaluation.",
      "Document architecture and decisions; self-assess against the rubric.",
    ],
    theory: [
      { kind: "concept", heading: "What the capstone proves", body: "Day 120 delivers an agent platform that runs durable, resumable, observable workflows using per-user memory and both local and MCP tools, with human approval and guardrails on high-impact actions, cross-component isolation, exactly-once side effects with compensation, and platform-level evaluation. It grows the Phase 2/3 assistant into production-grade agent infrastructure." },
      { kind: "architecture", heading: "Reference architecture", body: "Authenticated API → persistent/resumable workflows → memory + local/MCP tools + RAG (all identity-scoped) → guardrails + human approval (restart-safe) → saga compensation on failure → hierarchical tracing + ops signals. An acceptance suite and platform eval validate it. README foregrounds MCP, state, approval, and isolation." },
      { kind: "applications", heading: "Toward Phase 5", body: "Phase 5 replaces mock commerce tools with real Shopify APIs (and builds a Shopify app) behind the same platform — so this durable, safe platform becomes the engine for a real commerce AI product." },
    ],
    examples: [
      { title: "Capstone acceptance (excerpt)", language: "text", code: `GIVEN authenticated users and the running platform (incl. an MCP server)
WHEN they run multi-step tasks that use MCP tools and high-impact actions
THEN the agent uses MCP tools, runs persist and resume after restart,
high-impact actions pause for approval (restart-safe) and complete/deny correctly,
failures compensate to consistency, users are isolated across components,
AND the platform eval (success/cost/latency) meets target.`, explanation: "The full rubric — MCP, state, approval, isolation, reliability, eval — as verifiable behaviour." },
    ],
    resources: [
      res("mcp", "Final MCP reference.", "reference"),
      res("langgraph", "Final durability/approval reference.", "reference"),
      res("owaspTop10", "Final isolation/security pass.", "reference"),
    ],
    exercises: [
      { title: "Ship the capstone", problem: "Deliver and verify the platform against the Day 120 rubric and acceptance criteria.", requirements: ["MCP integration used in runs", "Durable/resumable state", "Human approval (restart-safe)", "Cross-component isolation + reliability", "Platform eval at target", "README + architecture doc"], expectedOutput: "A running, documented, reliable platform meeting the rubric.", difficulty: "stretch", completionCriteria: ["All rubric sections met", "MCP/state/approval demonstrated", "Eval at target"], hints: ["Run the one-command acceptance", "Lead the demo with the hard guarantees"] },
      { title: "Demo + self-grade", problem: "Demonstrate the required capabilities and the scorecard, then self-grade with a prioritised gap list for Phase 5.", requirements: ["Demo: MCP, resume, approval, isolation, scorecard", "Self-scored rubric", "Prioritised gaps"], expectedOutput: "A demo artifact and honest self-assessment feeding Phase 5.", difficulty: "medium", completionCriteria: ["Required capabilities demoed", "Honest self-grade"], hints: ["Show a restart during approval", "Gaps guide the Shopify integration"] },
    ],
    questions: [
      { type: "conceptual", prompt: "How does the Phase 4 capstone build on Phases 2 and 3?", answer: "It turns the tool-using, knowledge-grounded assistant into a durable platform: adding persistent/resumable workflows and state, per-user memory, MCP-based external tools, human approval that survives restarts, saga compensation, cross-component isolation, and platform-level observability/evaluation — production-grade agent infrastructure." },
      { type: "technical", prompt: "What three capabilities must the demo explicitly show for this rubric?", answer: "MCP integration (a genuine MCP tool used in a run), state management (a run persisting and resuming after a restart), and human approval (a high-impact action pausing for and completing/denying on approval, ideally restart-safe) — plus isolation and the eval scorecard as support." },
      { type: "scenario", prompt: "A reviewer asks what makes this 'production-grade' rather than a prototype. Summarise.", answer: "Durable, resumable runs with checkpointing; exactly-once side effects via idempotency and saga compensation; human approval surviving restarts; standards-based MCP integration; verified cross-component isolation; load resilience (limits, circuit breakers); and observability/ops readiness with platform-level evaluation — reliability guarantees prototypes lack, all verified by an acceptance suite." },
    ],
    deliverable: { type: "milestone", title: "AI Agent Platform (Phase 4 capstone)", description: "A complete, demonstrated agent platform with MCP integration, durable/resumable state, restart-safe human approval, cross-component isolation, reliability, and platform-level evaluation — documented and self-assessed against the rubric." },
    completion: ["The platform meets the Day 120 rubric end-to-end.", "MCP, durable state, and human approval are demonstrated.", "Isolation, reliability, and a platform eval scorecard are shown.", "A README/architecture doc and honest self-assessment exist.", ...baseCompletion],
  }),
];
