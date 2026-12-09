import type { DaySpec } from "./types.js";
import { res } from "./resources.js";
import { day, baseCompletion, T } from "./authoring.js";

// Phase 3 — Days 61–90: Embeddings, Vector Databases, RAG, Evaluation.
export const phase3Days: DaySpec[] = [
  day({
    day: 61,
    topic: "Embeddings Fundamentals: Meaning as Vectors",
    summary: "Understand how text becomes vectors whose geometry encodes semantic similarity.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 19 LLM basics"],
    dependsOn: [19],
    objectives: [
      "Explain what an embedding is and why similar meanings map to nearby vectors.",
      "Describe embedding dimensionality and what a vector 'space' represents.",
      "Contrast semantic similarity with keyword matching.",
      "Identify tasks embeddings enable (search, clustering, dedup, RAG).",
    ],
    theory: [
      { kind: "concept", heading: "Text → vector", body: "An embedding model maps text to a fixed-length vector of numbers so that semantically similar texts land close together in that high-dimensional space. Unlike keyword matching, embeddings capture meaning: 'how do I return an item' and 'refund process' are near each other despite sharing few words. This geometric view of meaning is the foundation of semantic search and RAG." },
      { kind: "applications", heading: "What embeddings unlock", body: "Because similarity is distance, embeddings power semantic search (find relevant text by meaning), clustering (group similar items), deduplication, recommendation, and retrieval for RAG. The same vectors serve many tasks — you embed once and reuse." },
    ],
    examples: [
      { title: "Similarity by meaning, not words", language: "text", code: `embed("reset my password")   -> v1
embed("I forgot my login")   -> v2   (close to v1)
embed("the weather in Paris") -> v3  (far from v1, v2)
cosine(v1, v2) ~ high;  cosine(v1, v3) ~ low`, explanation: "Nearby vectors mean similar meaning — this is why semantic search beats keyword match for paraphrased queries." },
    ],
    resources: [
      res("openaiEmbed", "Read the embeddings concept and use cases."),
      res("anthropic", "Read embeddings guidance / recommended providers.", "reference"),
      res("pinecone", "Read 'What are vector embeddings?' learning material.", "reference"),
    ],
    exercises: [
      { title: "Explore a vector space", problem: "Embed ~10 short texts (some paraphrases, some unrelated) and compute pairwise cosine similarity.", requirements: ["Embed 10 texts", "Compute a similarity matrix", "Identify the nearest pairs"], expectedOutput: "Paraphrases show high similarity; unrelated texts show low — matching intuition.", difficulty: "medium", completionCriteria: ["Paraphrases cluster", "Unrelated texts are distant"], hints: ["Reuse your LLM provider's embeddings endpoint", "Cosine = dot of normalised vectors"] },
      { title: "Embeddings vs keyword", problem: "Pick a query and a set of docs where the best match shares few keywords; show embeddings rank it higher than keyword overlap would.", requirements: ["A paraphrase-heavy example", "Keyword-overlap ranking", "Embedding-similarity ranking", "Compare"], expectedOutput: "Embedding ranking surfaces the semantically correct doc that keyword overlap misses.", difficulty: "medium", completionCriteria: ["Semantic win demonstrated", "You can explain why"], hints: ["Use synonyms/paraphrase in the best doc", "Count shared words for the keyword baseline"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why do embeddings outperform keyword matching for paraphrased queries?", answer: "Embeddings place text by meaning, so paraphrases with different words still map to nearby vectors and are found by similarity. Keyword matching relies on shared surface words, so it misses semantically equivalent phrasings." },
      { type: "technical", prompt: "What does distance between two embeddings represent?", answer: "Semantic (dis)similarity: smaller distance (or higher cosine similarity) means the texts are closer in meaning, as learned by the embedding model. It's a geometric proxy for 'how related are these meanings.'" },
      { type: "scenario", prompt: "You want to find FAQ answers relevant to a user's freely-worded question. Why are embeddings a good fit?", answer: "User questions are paraphrases of FAQ topics with varied wording; embeddings match by meaning, retrieving the right FAQ even when words differ — exactly what keyword search struggles with." },
    ],
    deliverable: { type: "code", title: "Embedding similarity explorer", description: "A script that embeds texts, computes cosine similarity, and demonstrates a semantic win over keyword overlap." },
    completion: ["Paraphrases cluster and unrelated texts are distant in your experiment.", "You can explain embeddings vs keyword matching.", "A semantic-search win over keyword overlap is demonstrated.", ...baseCompletion],
  }),

  day({
    day: 62,
    topic: "Generating Embeddings: Models, Dimensions & Batching",
    summary: "Produce embeddings efficiently and understand model/dimension choices and their costs.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 61 embeddings", "Day 24 cost/retries"],
    dependsOn: [61, 24],
    objectives: [
      "Call an embeddings API and handle dimensions, batching, and limits.",
      "Choose an embedding model by quality, dimension, and cost.",
      "Batch and retry embedding generation resiliently.",
      "Normalise vectors and store them with their source text/metadata.",
    ],
    theory: [
      { kind: "concept", heading: "Choosing and calling an embedding model", body: "Embedding models differ in quality, vector dimension (e.g. 384–3072), max input length, and price. Higher dimensions can capture more nuance but cost more storage/compute. You must embed the query with the same model as the documents. Batch inputs to reduce round-trips and cost, and apply retries (Day 24) since it's an external call." },
      { kind: "mistakes", heading: "Embedding mistakes", body: "Mixing models for docs vs queries (incompatible spaces), ignoring max input length (truncation), one-at-a-time calls (slow/costly), and not storing the source text/metadata alongside the vector (so you can't return the actual content later)." },
    ],
    examples: [
      { title: "Batched, resilient embedding", code: `async function embedBatch(texts: string[]): Promise<number[][]> {
  const res = await withRetry(() => client.embeddings.create({ model: EMBED_MODEL, input: texts }));
  return res.data.map((d) => d.embedding); // same model for docs AND queries
}
// store: { id, text, metadata, vector } so retrieval can return real content`, explanation: "Batching cuts cost/latency; retries add resilience; storing text+metadata with the vector makes retrieval useful." },
    ],
    resources: [
      res("openaiEmbed", "Read the embeddings API, dimensions, and batching."),
      res("pinecone", "Read embedding model selection guidance.", "reference"),
      res("anthropic", "Read recommended embedding approaches.", "reference"),
    ],
    exercises: [
      { title: "Resilient embedding pipeline", problem: "Build a function that embeds a batch of texts with the right model, retries, and returns vectors paired with source text/metadata.", requirements: ["Batch input", "Retry on transient errors", "Pair vector with text+metadata", "Record token/cost if available"], expectedOutput: "A batch of {text, metadata, vector} records produced resiliently.", difficulty: "medium", completionCriteria: ["Batching used", "Vectors paired with source"], hints: ["Reuse withRetry from Day 24", "Keep a stable id per record"] },
      { title: "Model/dimension trade-off note", problem: "Compare two embedding models (or dimensions) on your Day 61 similarity task and note quality vs cost/storage.", requirements: ["Two configs", "Same similarity task", "Note quality + storage/cost differences"], expectedOutput: "A short recommendation balancing quality and cost.", difficulty: "medium", completionCriteria: ["Fair comparison", "Trade-off articulated"], hints: ["Storage scales with dimension × count", "Measure similarity quality consistently"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why must documents and queries be embedded with the same model?", answer: "Different models produce vectors in different, incompatible spaces; similarity is only meaningful within one model's space. Embedding the query with a different model than the documents makes the distances meaningless and retrieval wrong." },
      { type: "technical", prompt: "Why batch embedding requests, and what else should you store with each vector?", answer: "Batching reduces the number of API round-trips, cutting latency and cost. Store the source text and metadata (and a stable id) with each vector so retrieval can return the actual content and apply filters, not just a bare vector." },
      { type: "scenario", prompt: "Higher-dimension embeddings improved quality slightly but your vector storage and query cost jumped. How do you decide?", answer: "Weigh the small quality gain against the storage/compute cost at your scale; if the lower-dimension model meets quality targets on your eval, prefer it. Decide with the measured trade-off, not by default to the biggest model." },
    ],
    deliverable: { type: "feature", title: "Resilient embedding generation", description: "A batched, retrying embedding pipeline that pairs vectors with source text/metadata, plus a model/dimension trade-off note." },
    completion: ["Embeddings are generated in batches with retries.", "Vectors are stored with source text and metadata.", "You can justify your model/dimension choice on quality vs cost.", ...baseCompletion],
  }),

  day({
    day: 63,
    topic: "Similarity Metrics & Naive Vector Search",
    summary: "Implement similarity search by hand to understand what a vector database does for you.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 62 embeddings"],
    dependsOn: [62],
    objectives: [
      "Compute cosine similarity, dot product, and Euclidean distance and know when each applies.",
      "Implement brute-force top-k search over an in-memory vector set.",
      "Explain why brute-force doesn't scale and what that motivates.",
      "Return source content and scores from a search.",
    ],
    theory: [
      { kind: "concept", heading: "Similarity metrics", body: "Cosine similarity measures angle (direction) and is the usual choice for text embeddings; dot product also factors magnitude; Euclidean distance measures straight-line distance. For normalised vectors, cosine and dot align and Euclidean ranking matches cosine. Pick the metric your embedding model recommends and be consistent." },
      { kind: "tradeoffs", heading: "Brute force vs scale", body: "Naive search compares the query to every stored vector — O(n) per query. Fine for thousands of vectors, infeasible for millions (latency, cost). This motivates approximate nearest-neighbour (ANN) indexes and vector databases (next days), which trade a little accuracy for massive speedups." },
    ],
    examples: [
      { title: "Brute-force top-k", code: `function cosine(a: number[], b: number[]) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i]*b[i]; na += a[i]*a[i]; nb += b[i]*b[i]; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}
function search(q: number[], store: {text:string;vector:number[]}[], k = 5) {
  return store.map((r) => ({ text: r.text, score: cosine(q, r.vector) }))
              .sort((a, b) => b.score - a.score).slice(0, k);
}`, explanation: "Compare the query to every vector and take the top k — correct but O(n), which is why databases use ANN indexes at scale." },
    ],
    resources: [
      res("pinecone", "Read distance metrics (cosine/dot/euclidean) explanation.", "reference"),
      res("pgvector", "Read the supported distance operators.", "reference"),
      res("openaiEmbed", "Re-read similarity recommendations for the model.", "reference"),
    ],
    exercises: [
      { title: "Implement top-k search", problem: "Build brute-force top-k semantic search over your Day 62 records and return text + score.", requirements: ["Cosine similarity", "Top-k with scores", "Return source text", "Test with a query"], expectedOutput: "A query returns the k most semantically similar texts with scores.", difficulty: "medium", completionCriteria: ["Correct ranking", "Source text returned"], hints: ["Sort descending by score", "Normalise once if you'll reuse vectors"] },
      { title: "Measure the scaling wall", problem: "Time your search as the store grows (e.g. 1k, 10k, 100k synthetic vectors) and plot/record the trend.", requirements: ["Grow the store", "Time queries at each size", "Record the trend"], expectedOutput: "Evidence that query time grows roughly linearly with store size.", difficulty: "medium", completionCriteria: ["Linear-ish growth shown", "You can explain the motivation for ANN"] , hints: ["Generate random vectors to pad the store", "console.time per query"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is cosine similarity the usual choice for text embeddings?", answer: "It compares direction (angle) rather than magnitude, so it captures semantic orientation regardless of vector length — which matches how text embedding models encode meaning. (For normalised vectors it aligns with dot product.)" },
      { type: "technical", prompt: "What is the time complexity of brute-force search and why does it matter?", answer: "O(n) per query — it compares the query to every stored vector. It matters because at millions of vectors this becomes too slow/expensive per query, motivating approximate nearest-neighbour indexes that answer in sublinear time." },
      { type: "scenario", prompt: "Your in-memory search is fine at 5k docs but unusable at 2M. What's the solution class?", answer: "An approximate nearest-neighbour (ANN) index / vector database, which builds a structure (e.g. HNSW) to find near neighbours in sublinear time, trading a small amount of recall for large speedups." },
    ],
    deliverable: { type: "code", title: "Brute-force semantic search + scaling study", description: "A working top-k cosine search returning text and scores, plus a timing study showing why brute force doesn't scale." },
    completion: ["Top-k search returns correctly-ranked source text with scores.", "A timing study shows linear growth with store size.", "You can justify the move to ANN/vector databases.", ...baseCompletion],
  }),

  day({
    day: 64,
    topic: "Vector Databases & ANN Indexes",
    summary: "Understand how vector databases make similarity search fast at scale, and their trade-offs.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 63 naive search"],
    dependsOn: [63],
    objectives: [
      "Explain approximate nearest-neighbour search and the recall/speed trade-off.",
      "Describe HNSW at a high level and key index parameters.",
      "Compare vector DB options (pgvector, Chroma, hosted) by trade-offs.",
      "Choose a vector store for the course project.",
    ],
    theory: [
      { kind: "internals", heading: "ANN and HNSW", body: "Approximate nearest-neighbour (ANN) indexes find near neighbours without scanning everything, accepting slightly imperfect recall for huge speedups. HNSW (Hierarchical Navigable Small World) builds a layered graph you traverse greedily toward the query; parameters like ef and M trade recall against speed/memory. This is what vector DBs use under the hood." },
      { kind: "tradeoffs", heading: "Choosing a vector store", body: "pgvector adds vectors to Postgres (one database, SQL + vectors, great if you already use Postgres); Chroma is a lightweight embeddable store good for local dev; hosted services (e.g. Pinecone) offload scaling/ops. Choose by existing stack, scale, ops appetite, and whether you need metadata filtering and hybrid search." },
    ],
    examples: [
      { title: "Recall/speed knob (conceptual)", language: "text", code: `higher ef / more search effort -> better recall, slower queries
lower ef                        -> faster queries, may miss some neighbours
Index build (M) affects graph connectivity (recall vs memory/build time).
You tune these to hit a target recall@k at acceptable latency.`, explanation: "ANN gives you a dial between accuracy and speed; you set it from measured recall and latency targets." },
    ],
    resources: [
      res("pgvector", "Read indexing (HNSW/IVFFlat) and distance operators."),
      res("chroma", "Read the Chroma getting-started and concepts."),
      res("pinecone", "Read ANN/HNSW explainer and index concepts.", "reference"),
    ],
    exercises: [
      { title: "Compare and choose", problem: "Write a comparison of pgvector, Chroma, and a hosted option against criteria (stack fit, scale, ops, filtering) and pick one for the project.", requirements: ["≥4 criteria", "Each option assessed", "A justified choice"], expectedOutput: "A decision doc selecting a vector store with reasons.", difficulty: "medium", completionCriteria: ["Criteria-based", "Choice justified"], hints: ["You already use SQLite/Prisma — consider the Postgres/pgvector path for prod", "Chroma is easy for local dev"] },
      { title: "Explain the recall/speed trade-off", problem: "Write a clear explanation (for a teammate) of ANN recall vs speed and what the key knobs do.", requirements: ["Define recall@k", "Explain the trade-off", "Describe at least one tunable parameter"], expectedOutput: "A teammate-ready explanation of ANN trade-offs.", difficulty: "easy", completionCriteria: ["Recall/speed explained", "A knob described"], hints: ["ef controls search breadth", "Recall@k = fraction of true top-k found"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What do you give up with approximate nearest-neighbour search, and what do you gain?", answer: "You give up guaranteed exact results (some true neighbours may be missed — lower recall), and gain large speedups (sublinear search) that make similarity search viable at millions of vectors. You tune the trade-off to hit a target recall at acceptable latency." },
      { type: "technical", prompt: "At a high level, how does HNSW find neighbours quickly?", answer: "It builds a multi-layer graph of vectors (small-world structure); a query starts at a coarse top layer and greedily hops toward closer neighbours, descending layers, so it reaches the near neighbours without comparing against every vector." },
      { type: "scenario", prompt: "You already run Postgres and need metadata filtering with vectors at moderate scale. Which store fits and why?", answer: "pgvector — it adds vector search to your existing Postgres, so you keep one database, use SQL for metadata filtering alongside vector distance, and avoid operating a separate system, which suits moderate scale well." },
    ],
    deliverable: { type: "documentation", title: "Vector store decision + ANN explainer", description: "A criteria-based comparison selecting a vector store for the project and a clear ANN recall/speed explainer." },
    completion: ["A vector store is chosen with documented reasons.", "You can explain ANN recall/speed and a key parameter.", "The choice fits the project's stack and scale.", ...baseCompletion],
  }),

  day({
    day: 65,
    topic: "Document Chunking Strategies",
    summary: "Split documents into retrieval units that preserve meaning and fit the context budget.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 61 embeddings", "Day 19 context window"],
    dependsOn: [61, 19],
    objectives: [
      "Explain why chunking matters for retrieval quality and context budget.",
      "Implement size- and structure-based chunking with overlap.",
      "Choose chunk size/overlap for a document type and justify it.",
      "Attach metadata (source, position) to each chunk.",
    ],
    theory: [
      { kind: "concept", heading: "Why chunk", body: "You can't embed or retrieve whole documents usefully: embeddings blur long text, and you must fit retrieved content in the context window. Chunking splits documents into coherent units (paragraphs/sections) small enough to embed precisely and assemble into a prompt. Chunk quality directly caps retrieval quality — bad chunks (mid-sentence splits, too large/small) wreck RAG." },
      { kind: "tradeoffs", heading: "Size, overlap, and structure", body: "Smaller chunks give precise matches but may lack context; larger chunks carry context but dilute relevance and cost more tokens. Overlap preserves continuity across boundaries. Structure-aware splitting (by headings/paragraphs) beats blind fixed-size splitting. Choose per document type and validate with evals (Day 76)." },
    ],
    examples: [
      { title: "Overlapping, structure-aware chunking (sketch)", code: `function chunk(text: string, size = 800, overlap = 120) {
  const paras = text.split(/\\n{2,}/);          // respect paragraph structure
  const chunks: {text:string; start:number}[] = [];
  let buf = "", start = 0, pos = 0;
  for (const p of paras) {
    if ((buf + p).length > size) { chunks.push({ text: buf, start }); buf = buf.slice(-overlap); start = pos - overlap; }
    buf += (buf ? "\\n\\n" : "") + p; pos += p.length + 2;
  }
  if (buf) chunks.push({ text: buf, start });
  return chunks;                                 // attach source + position as metadata
}`, explanation: "Split on structure, cap size, keep overlap for continuity, and record position so chunks trace back to the source." },
    ],
    resources: [
      res("langchain", "Read text splitters (recursive/structure-aware)."),
      res("pinecone", "Read chunking strategy guidance.", "reference"),
      res("chroma", "Read ingestion/chunking docs.", "reference"),
    ],
    exercises: [
      { title: "Build a chunker", problem: "Implement structure-aware chunking with configurable size/overlap and per-chunk metadata.", requirements: ["Respect paragraph/section boundaries", "Configurable size + overlap", "Metadata: source, position/index", "Avoid mid-sentence splits where possible"], expectedOutput: "A document splits into coherent, overlapping chunks with metadata.", difficulty: "medium", completionCriteria: ["Chunks are coherent", "Metadata attached"], hints: ["Split on blank lines first", "Carry overlap from the previous chunk"] },
      { title: "Chunk-size experiment", problem: "Chunk the same doc three ways (small/medium/large) and inspect retrieval precision for a few queries.", requirements: ["3 chunk configs", "A few test queries", "Compare retrieved relevance"], expectedOutput: "Observations on how chunk size affects retrieval relevance.", difficulty: "medium", completionCriteria: ["Effect observed", "A choice justified"], hints: ["Too large dilutes; too small loses context", "You'll formalise this with evals on Day 76"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why does chunk quality cap RAG quality?", answer: "Retrieval can only return chunks; if chunks split meaning badly (mid-sentence), are too large (diluting relevance) or too small (missing context), then even perfect retrieval returns poor context, and the generation grounded on it suffers. Good chunks are a prerequisite for good RAG." },
      { type: "technical", prompt: "What does chunk overlap achieve?", answer: "It preserves continuity across chunk boundaries so a fact spanning the boundary isn't lost or split; the overlapping region appears in both adjacent chunks, improving the chance that boundary-spanning context is retrievable." },
      { type: "scenario", prompt: "Retrieval returns chunks that are topically right but cut off mid-explanation. What chunking changes help?", answer: "Use structure-aware splitting (on paragraphs/sections, not fixed characters), increase chunk size modestly, and add overlap so explanations aren't severed — then validate the change with retrieval evals." },
    ],
    deliverable: { type: "code", title: "Document chunker with metadata", description: "A configurable, structure-aware chunker producing coherent overlapping chunks with source/position metadata, plus a chunk-size observation." },
    completion: ["Chunks respect structure and carry metadata.", "Size/overlap are configurable and justified.", "You can explain chunking's impact on RAG quality.", ...baseCompletion],
  }),

  day({
    day: 66,
    topic: "Building the Ingestion Pipeline: Load → Chunk → Embed → Store",
    summary: "Assemble a reliable pipeline that turns source documents into searchable vectors.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Days 62, 64, 65"],
    dependsOn: [62, 64, 65],
    objectives: [
      "Build an end-to-end ingestion pipeline into your chosen vector store.",
      "Make ingestion idempotent and re-runnable (upsert by stable id).",
      "Store chunk text and metadata for retrieval and filtering.",
      "Handle large corpora with batching and error handling.",
    ],
    theory: [
      { kind: "architecture", heading: "The ingestion pipeline", body: "Ingestion: load documents → chunk (Day 65) → embed in batches (Day 62) → upsert into the vector store with text + metadata (Day 64). It should be idempotent (re-running updates rather than duplicating, via stable ids), resilient (batch + retry), and record enough metadata (source, position, tenant) for retrieval and access control later." },
      { kind: "mistakes", heading: "Ingestion mistakes", body: "Non-idempotent ingestion (re-runs create duplicates), embedding one chunk per call (slow/costly), not storing chunk text (can't return content), missing tenant/source metadata (no isolation/filtering later), and no error handling for a bad document." },
    ],
    examples: [
      { title: "Idempotent upsert ingestion (sketch)", code: `for (const doc of docs) {
  const chunks = chunk(doc.text).map((c, i) => ({
    id: \`\${doc.id}:\${i}\`,                 // stable id -> idempotent upsert
    text: c.text, metadata: { source: doc.id, pos: c.start, tenant: doc.tenant },
  }));
  const vectors = await embedBatch(chunks.map((c) => c.text));
  await store.upsert(chunks.map((c, i) => ({ ...c, vector: vectors[i] })));
}`, explanation: "Stable ids make re-ingestion safe; metadata (source/tenant) enables filtering and isolation; batching keeps it efficient." },
    ],
    resources: [
      res("chroma", "Read add/upsert and collections."),
      res("pgvector", "Read inserting/indexing vectors.", "reference"),
      res("langchain", "Skim document loaders / ingestion patterns.", "reference"),
    ],
    exercises: [
      { title: "End-to-end ingestion", problem: "Ingest a small corpus (e.g. a product FAQ/docs set) into your vector store with text + metadata.", requirements: ["Load → chunk → embed → upsert", "Stable ids (idempotent)", "Store text + source/tenant metadata", "Batch + retry"], expectedOutput: "The corpus is searchable; re-running ingestion doesn't duplicate.", difficulty: "hard", completionCriteria: ["Idempotent upsert", "Metadata stored"], hints: ["Reuse your chunker + embedBatch", "Id = docId:chunkIndex"] },
      { title: "Scale & failure handling", problem: "Ingest a larger synthetic corpus and ensure a single bad document doesn't abort the whole run.", requirements: ["Batch across many docs", "Per-doc error isolation", "Report skipped docs"], expectedOutput: "Large ingestion completes, skipping/reporting bad docs without crashing.", difficulty: "medium", completionCriteria: ["Run completes", "Bad docs isolated + reported"], hints: ["try/catch per doc", "Log a summary of failures"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why must ingestion be idempotent?", answer: "Because you re-run it (content updates, retries, re-deploys); without idempotency each run creates duplicate chunks, bloating the index and skewing retrieval. Stable ids let re-ingestion upsert (update in place) instead of duplicating." },
      { type: "technical", prompt: "What metadata should each stored chunk carry and why?", answer: "At least source document id and position (to trace/cite and reassemble), and tenant/owner (for filtering and per-user isolation later). This metadata enables citations, filtered retrieval, and access control." },
      { type: "scenario", prompt: "One malformed document throws mid-ingestion and the whole batch of 10,000 fails. What's the fix?", answer: "Isolate errors per document (try/catch around each), skip and log the bad one, and continue — so a single failure doesn't abort the entire run; then report which documents were skipped." },
    ],
    deliverable: { type: "feature", title: "Idempotent ingestion pipeline", description: "An end-to-end load→chunk→embed→upsert pipeline into the vector store with stable ids, text+metadata, batching, retries, and per-document error isolation." },
    completion: ["A corpus is ingested and searchable.", "Re-running ingestion is idempotent (no duplicates).", "A bad document doesn't abort the run and is reported.", ...baseCompletion],
  }),

  day({
    day: 67,
    topic: "Retrieval: Top-k, Metadata Filtering & Relevance",
    summary: "Retrieve the right chunks with top-k search, metadata filters, and score thresholds.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 66 ingestion"],
    dependsOn: [66],
    objectives: [
      "Query the vector store for top-k relevant chunks with scores.",
      "Apply metadata filters (source, tenant, type) to scope retrieval.",
      "Use score thresholds to drop weak matches.",
      "Return chunks with citations (source + position).",
    ],
    theory: [
      { kind: "concept", heading: "Retrieval is more than top-k", body: "Good retrieval combines semantic similarity (top-k by vector) with metadata filtering (only this tenant's docs, only FAQs) and relevance thresholds (discard matches below a score). It returns not just text but citations (source/position) so the generator can attribute answers and you can verify them. Filtering is also the basis of per-user isolation (Day 71)." },
      { kind: "mistakes", heading: "Retrieval mistakes", body: "Blindly taking top-k even when all matches are weak (returns irrelevant context → hallucination), no metadata filtering (cross-tenant leakage, off-topic hits), too-large k (context bloat), and dropping citations (can't verify or attribute)." },
    ],
    examples: [
      { title: "Filtered, thresholded retrieval", code: `async function retrieve(query: string, tenant: string, k = 5, minScore = 0.3) {
  const [qv] = await embedBatch([query]);
  const hits = await store.query({ vector: qv, k, filter: { tenant } }); // scope by tenant
  return hits.filter((h) => h.score >= minScore)                         // drop weak matches
             .map((h) => ({ text: h.text, source: h.metadata.source, pos: h.metadata.pos, score: h.score }));
}`, explanation: "Tenant filter scopes results, the threshold drops irrelevant hits, and citations travel with each chunk." },
    ],
    resources: [
      res("chroma", "Read querying with where-filters and n_results."),
      res("pgvector", "Read combining vector distance with SQL filters.", "reference"),
      res("pinecone", "Read metadata filtering in queries.", "reference"),
    ],
    exercises: [
      { title: "Filtered retrieval with citations", problem: "Build a retrieval function supporting top-k, a metadata filter, a score threshold, and citation output.", requirements: ["Embed query with the same model", "Top-k + metadata filter", "Score threshold", "Return source/position"], expectedOutput: "Queries return relevant, scoped chunks with citations, dropping weak matches.", difficulty: "medium", completionCriteria: ["Filtering works", "Weak matches dropped", "Citations returned"], hints: ["Tune the threshold on examples", "Keep k modest to control context"] },
      { title: "Threshold tuning", problem: "For an out-of-scope query, show that thresholding returns no (or few) chunks rather than forcing irrelevant ones.", requirements: ["An out-of-scope query", "Demonstrate near-empty retrieval", "Contrast with no-threshold behaviour"], expectedOutput: "Out-of-scope queries don't surface irrelevant context when thresholded.", difficulty: "medium", completionCriteria: ["Out-of-scope handled", "Threshold justified"], hints: ["Pick a query unrelated to the corpus", "This sets up 'no answer' handling on Day 70"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why isn't 'return the top-k' always the right retrieval behaviour?", answer: "If all matches are weak (the query is out of scope), top-k still returns the least-bad chunks, which are irrelevant and lead the generator to hallucinate. A score threshold lets retrieval return little/nothing when nothing is actually relevant." },
      { type: "technical", prompt: "What two roles does metadata filtering play in retrieval?", answer: "Scoping relevance (restrict to the right document type/source) and security/isolation (restrict to the tenant/user's own documents), preventing both off-topic hits and cross-tenant data leakage." },
      { type: "scenario", prompt: "Users in a multi-tenant app occasionally see another company's content in answers. What's missing in retrieval?", answer: "A tenant metadata filter on the query, so retrieval only returns the requesting tenant's chunks. Without it, semantic search can surface any tenant's vectors — a serious isolation bug (see Day 71)." },
    ],
    deliverable: { type: "feature", title: "Filtered retrieval with citations", description: "A retrieval function supporting top-k, metadata filtering, score thresholds, and citation output, demonstrated on in-scope and out-of-scope queries." },
    completion: ["Retrieval supports metadata filters and score thresholds.", "Out-of-scope queries don't force irrelevant context.", "Results carry citations (source/position).", ...baseCompletion],
  }),

  day({
    day: 68,
    topic: "RAG Fundamentals: Retrieve-then-Generate",
    summary: "Understand the RAG pattern and why grounding generation in retrieved context reduces hallucination.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 67 retrieval", "Day 19 hallucination"],
    dependsOn: [67, 19],
    objectives: [
      "Explain the retrieve-then-generate pattern and the role of grounding.",
      "Describe how RAG addresses stale/unknown knowledge and hallucination.",
      "Identify RAG's limits (retrieval quality bounds answer quality).",
      "Contrast RAG with fine-tuning and long-context stuffing.",
    ],
    theory: [
      { kind: "concept", heading: "Retrieve-then-generate", body: "RAG retrieves relevant chunks for a query and inserts them into the prompt as grounding, instructing the model to answer from that context (with citations). This gives the model current, domain-specific, or private knowledge it wasn't trained on, and reduces hallucination by anchoring answers in real sources. The model reasons over provided facts instead of recalling fuzzy ones." },
      { kind: "tradeoffs", heading: "RAG vs fine-tuning vs long context", body: "RAG adds knowledge at query time (easy to update, cite, and scope) — ideal for changing/private facts. Fine-tuning changes behaviour/style and bakes in knowledge (costly to update, no citations). Stuffing everything into a long context is simple but expensive and dilutes attention. RAG is usually the right default for knowledge-grounded answers." },
    ],
    examples: [
      { title: "RAG prompt shape", language: "text", code: `system: Answer ONLY using the <context>. If it's not there, say you don't know. Cite sources.
user:
<context>
[1] (faq.md) To return an item, start a return within 30 days...
[2] (policy.md) Refunds are issued to the original payment method...
</context>
Question: How do I get a refund?`, explanation: "Retrieved chunks become grounding; the instruction forces answers from context and enables citations and 'I don't know.'" },
    ],
    resources: [
      res("ragSurvey", "Read the original RAG paper's abstract/intro.", "reference"),
      res("anthropic", "Read RAG / grounding guidance.", "reference"),
      res("openai", "Read retrieval-augmented generation guidance.", "reference"),
    ],
    exercises: [
      { title: "RAG vs no-RAG comparison", problem: "Ask the model a question only answerable from your corpus, with and without retrieved context; compare.", requirements: ["A corpus-specific question", "No-context answer", "With-context (RAG) answer", "Compare accuracy/citations"], expectedOutput: "RAG answers correctly with citations; the no-context answer is wrong or hedged.", difficulty: "medium", completionCriteria: ["Grounding improves correctness", "Citations present with RAG"], hints: ["Pick a fact not in general knowledge", "Instruct 'answer only from context'"] },
      { title: "Decision note: RAG vs fine-tune vs long context", problem: "For three scenarios, choose RAG, fine-tuning, or long-context and justify.", requirements: ["3 scenarios", "A choice each", "Justification on update/cost/citations"], expectedOutput: "A reasoned mapping of scenario to technique.", difficulty: "easy", completionCriteria: ["Changing/private facts → RAG", "Reasoning sound"], hints: ["Need citations/freshness ⇒ RAG", "Style/behaviour change ⇒ fine-tune"] },
    ],
    questions: [
      { type: "conceptual", prompt: "How does RAG reduce hallucination?", answer: "By grounding generation in retrieved real sources and instructing the model to answer only from that context (and say 'I don't know' otherwise). The model reasons over provided facts instead of recalling fuzzy or absent ones, so answers are anchored and verifiable via citations." },
      { type: "technical", prompt: "When is RAG preferable to fine-tuning?", answer: "When the knowledge is changing, private, or needs citations/scoping — RAG updates by changing the index (no retraining), supports attribution, and can be access-controlled per user. Fine-tuning suits changing behaviour/style, not frequently-updated factual knowledge." },
      { type: "scenario", prompt: "Your RAG answers are wrong even though the prompt is good. Where should you look first?", answer: "Retrieval — RAG answer quality is bounded by what's retrieved. If the right chunks aren't retrieved (bad chunking, wrong k/threshold, poor query), the generator can't ground on them. Diagnose and fix retrieval before blaming the prompt." },
    ],
    deliverable: { type: "documentation", title: "RAG concept note + demonstration", description: "A committed note explaining retrieve-then-generate and RAG vs fine-tuning/long-context, with a demonstrated RAG-vs-no-RAG comparison." },
    completion: ["A RAG-vs-no-RAG comparison shows grounding's benefit.", "You can explain RAG vs fine-tuning vs long context.", "You understand retrieval bounds RAG quality.", ...baseCompletion],
  }),

  day({
    day: 69,
    topic: "Building a Basic RAG Pipeline End to End",
    summary: "Wire retrieval and generation into a working, cited RAG question-answering service.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Days 66, 67, 68"],
    dependsOn: [66, 67, 68],
    objectives: [
      "Combine retrieval and generation into a single RAG function/endpoint.",
      "Construct a grounding prompt with numbered context and citation instructions.",
      "Return the answer with the sources it used.",
      "Expose it as an authenticated endpoint with per-tenant scoping.",
    ],
    theory: [
      { kind: "architecture", heading: "RAG pipeline wiring", body: "A RAG request: embed the query → retrieve top-k scoped/thresholded chunks (Day 67) → build a prompt with numbered context and 'answer only from context, cite sources, say I don't know' → generate → return the answer plus the sources. Wrap it in an authenticated endpoint that passes the tenant/user into retrieval for isolation." },
      { kind: "mistakes", heading: "Pipeline mistakes", body: "Not scoping retrieval by tenant (leakage), not instructing the model to stick to context (it reverts to parametric knowledge), returning no sources (unverifiable), and dumping too many/too-large chunks (cost/dilution)." },
    ],
    examples: [
      { title: "RAG function (sketch)", code: `async function rag(query: string, tenant: string) {
  const chunks = await retrieve(query, tenant, 5, 0.3);
  if (chunks.length === 0) return { answer: "I don't have information on that.", sources: [] };
  const context = chunks.map((c, i) => \`[\${i + 1}] (\${c.source}) \${c.text}\`).join("\\n\\n");
  const answer = await generate({ system: GROUNDED_SYSTEM, user: \`<context>\\n\${context}\\n</context>\\nQuestion: \${query}\` });
  return { answer, sources: chunks.map((c, i) => ({ n: i + 1, source: c.source })) };
}`, explanation: "Retrieve (scoped) → ground → generate → return answer + sources; empty retrieval yields an honest 'I don't know.'" },
    ],
    resources: [
      res("anthropic", "Reference grounding prompt construction.", "reference"),
      res("chroma", "Reference querying for the retrieval half.", "reference"),
      res("expressRouting", "Reference for the endpoint.", "reference"),
    ],
    exercises: [
      { title: "End-to-end RAG endpoint", problem: "Build an authenticated /rag endpoint that answers from your corpus with citations and tenant scoping.", requirements: ["Auth + tenant scoping", "Retrieve → ground → generate", "Return answer + sources", "Honest 'I don't know' on empty retrieval"], expectedOutput: "Users get cited, grounded answers scoped to their tenant.", difficulty: "hard", completionCriteria: ["Answers are grounded + cited", "Tenant scoping enforced"], hints: ["Pass tenant from the JWT into retrieve", "Number context so the model can cite"] },
      { title: "Citation verification", problem: "Spot-check several answers against their cited sources to confirm faithfulness.", requirements: ["Several Q&A with citations", "Verify each claim is in a cited chunk", "Note any unsupported claims"], expectedOutput: "A faithfulness spot-check identifying any ungrounded claims.", difficulty: "medium", completionCriteria: ["Citations check out (or issues noted)", "Unsupported claims flagged"], hints: ["Open the cited source and confirm", "Unsupported claims → tighten the prompt/threshold"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why number the context chunks and ask for citations?", answer: "Numbering lets the model reference specific chunks ([1], [2]) so answers are attributable and verifiable; it also encourages the model to stay grounded in the provided sources rather than inventing, and lets you audit faithfulness." },
      { type: "technical", prompt: "How is per-tenant isolation enforced in the RAG endpoint?", answer: "By passing the authenticated user's tenant/owner into retrieval as a metadata filter, so only that tenant's chunks are ever retrieved and placed in the prompt. Isolation lives in retrieval scoping, not in the prompt." },
      { type: "scenario", prompt: "When retrieval finds nothing relevant, what should the RAG endpoint do and why?", answer: "Return an honest 'I don't have information on that' (no sources), rather than generating from parametric knowledge. Forcing an answer without grounding reintroduces hallucination, which RAG exists to prevent." },
    ],
    deliverable: { type: "api-endpoint", title: "Working RAG endpoint", description: "An authenticated, tenant-scoped RAG endpoint that retrieves, grounds, generates cited answers, and honestly declines when nothing relevant is retrieved." },
    completion: ["The endpoint returns grounded, cited answers.", "Retrieval is tenant-scoped (isolation).", "Empty retrieval yields an honest 'I don't know.'", ...baseCompletion],
  }),

  day({
    day: 70,
    topic: "Grounding, Citations & Hallucination Control",
    summary: "Make RAG answers faithful — strictly grounded, properly cited, and honest about gaps.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 69 RAG pipeline"],
    dependsOn: [69],
    objectives: [
      "Engineer prompts that force strict grounding and inline citations.",
      "Detect and handle insufficient-context cases ('I don't know').",
      "Reduce and measure unsupported claims (faithfulness).",
      "Balance grounding strictness against helpfulness.",
    ],
    theory: [
      { kind: "concept", heading: "Faithfulness", body: "A faithful RAG answer contains only claims supported by the retrieved context, with citations, and declines when context is insufficient. Achieving it is mostly prompt + retrieval discipline: instruct 'use only the context, cite each claim, if unsupported say you don't know', and ensure retrieval doesn't feed irrelevant chunks (thresholds). Faithfulness is what makes RAG trustworthy." },
      { kind: "tradeoffs", heading: "Strictness vs helpfulness", body: "Very strict grounding reduces hallucination but can make the system unhelpfully refuse when the answer is implied or partially present; looser grounding is more helpful but risks unsupported claims. Tune the instruction and threshold to your risk tolerance, and measure both faithfulness and helpfulness (Day 74)." },
    ],
    examples: [
      { title: "Strict grounding instruction", language: "text", code: `system:
- Answer ONLY using the provided <context>. Do not use outside knowledge.
- Cite the chunk number [n] after each claim.
- If the context does not contain the answer, reply exactly: "I don't know based on the available information."
- Do not speculate or fill gaps.`, explanation: "Explicit grounding, citation, and refusal rules drive faithful answers and honest gaps." },
    ],
    resources: [
      res("anthropic", "Read grounding/faithfulness and reducing hallucination."),
      res("promptEng", "Read instruction techniques for strict grounding.", "reference"),
      res("ragSurvey", "Context on grounding vs parametric knowledge.", "reference"),
    ],
    exercises: [
      { title: "Harden grounding", problem: "Tune your RAG system prompt to enforce strict grounding, citations, and a clear 'I don't know', then test on in- and out-of-scope questions.", requirements: ["Strict grounding instruction", "Citation per claim", "Explicit refusal format", "Test both scopes"], expectedOutput: "In-scope answers are cited; out-of-scope questions get the refusal, not a hallucination.", difficulty: "hard", completionCriteria: ["Out-of-scope refused", "Claims cited"], hints: ["Give an exact refusal string", "Pair with the retrieval threshold"] },
      { title: "Faithfulness spot-check protocol", problem: "Define and run a small protocol to label answers as faithful / partially / unfaithful against their sources.", requirements: ["A labelling rubric", "≥8 answers labelled", "A faithfulness rate computed"], expectedOutput: "A faithfulness rate and a list of failure patterns.", difficulty: "medium", completionCriteria: ["Rate computed", "Failure patterns identified"], hints: ["Unsupported claim = unfaithful", "This becomes automated on Day 74"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What makes a RAG answer 'faithful'?", answer: "Every claim it makes is supported by the retrieved context (and cited), and it declines when the context lacks the answer rather than inventing one. Faithfulness means no unsupported claims — the answer stays within what the sources actually say." },
      { type: "technical", prompt: "Which two levers most directly control hallucination in RAG?", answer: "Retrieval quality/thresholds (don't feed irrelevant or empty context) and prompt grounding instructions (answer only from context, cite claims, refuse when unsupported). Weak retrieval or loose instructions both reintroduce hallucination." },
      { type: "scenario", prompt: "Your RAG is faithful but now refuses too often, even when the answer is in the context. How do you rebalance?", answer: "Loosen the strictness slightly (allow reasonable synthesis of present facts), check the retrieval threshold isn't dropping relevant chunks, and measure both faithfulness and helpfulness so you tune to an acceptable balance rather than over-refusing." },
    ],
    deliverable: { type: "feature", title: "Faithful, cited RAG answers", description: "A hardened grounding prompt with citations and an explicit 'I don't know', validated on in- and out-of-scope questions, plus a manual faithfulness-rate spot-check." },
    completion: ["Out-of-scope questions are refused, not hallucinated.", "Claims are cited to context chunks.", "A faithfulness rate is measured and failure patterns noted.", ...baseCompletion],
  }),

  day({
    day: 71,
    topic: "Multi-Tenant RAG & Document Access Control",
    summary: "Ensure users only ever retrieve and see documents they're authorized to access.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 67 filtering", "Day 12 authz", "Day 69 RAG"],
    dependsOn: [67, 12, 69],
    objectives: [
      "Enforce per-tenant/per-user isolation at the retrieval layer.",
      "Store and filter on access-control metadata (tenant, owner, ACL).",
      "Prevent cross-tenant leakage and injection via documents.",
      "Handle PII in ingested content responsibly.",
    ],
    theory: [
      { kind: "concept", heading: "Isolation belongs in retrieval", body: "In a shared vector store, access control must be enforced where you query: every retrieval filters by the requesting user's tenant/ownership/ACL, so only permitted chunks can enter the prompt. The prompt is not a trust boundary — if an unauthorized chunk is retrieved, it will leak. This is Day 12's authorization applied to vectors." },
      { kind: "mistakes", heading: "RAG access-control mistakes", body: "No tenant filter (global semantic search leaks everyone's data), trusting client-supplied tenant (spoofable — derive it from the authenticated identity), ingesting PII without controls, and treating document content as trusted (documents can carry injection — Day 38)." },
    ],
    examples: [
      { title: "Authenticated tenant → mandatory filter", code: `// tenant comes from the verified JWT, never the request body
const tenant = req.user.tenant;
const chunks = await retrieve(query, tenant); // retrieve ALWAYS applies the tenant filter
// retrieve() must refuse to run without a tenant/ACL filter`, explanation: "Isolation is enforced by always filtering on the authenticated tenant; retrieval should be impossible without an access filter." },
    ],
    resources: [
      res("chroma", "Read where-filters for access control.", "reference"),
      res("owaspTop10", "Relate to Broken Access Control for RAG.", "reference"),
      res("owaspCheat", "PII handling / data protection guidance.", "reference"),
    ],
    exercises: [
      { title: "Enforce tenant isolation", problem: "Make retrieval require an access filter derived from the authenticated identity and prove cross-tenant retrieval is impossible.", requirements: ["Tenant from JWT, not body", "retrieve refuses without a filter", "Test: tenant A can't retrieve tenant B's chunks"], expectedOutput: "Tenant A's queries never return tenant B's content.", difficulty: "hard", completionCriteria: ["Isolation enforced at retrieval", "No unfiltered retrieval path"], hints: ["Make tenant a required arg", "Seed two tenants and test"] },
      { title: "Document injection + PII handling", problem: "Ingest a document containing an injected instruction and some PII; show injection is contained and define a PII handling policy.", requirements: ["Injected instruction in a doc", "Show it doesn't hijack behaviour", "A written PII policy (redact/restrict)"], expectedOutput: "Injected content is treated as data; a PII policy is defined and applied.", difficulty: "medium", completionCriteria: ["Injection contained", "PII policy defined"], hints: ["Frame context strictly as data", "Decide what PII to redact at ingest"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why must RAG access control be enforced at retrieval rather than in the prompt?", answer: "Because once an unauthorized chunk is retrieved into the prompt, it has effectively leaked — the prompt isn't a trust boundary. Filtering at retrieval (by authenticated tenant/ACL) ensures unauthorized content never enters the context in the first place." },
      { type: "technical", prompt: "Why derive the tenant from the authenticated identity instead of the request body?", answer: "A client-supplied tenant is spoofable — a user could set another tenant's id and retrieve their data. Deriving it from the verified JWT/session ties retrieval scope to the authenticated identity, which can't be forged." },
      { type: "scenario", prompt: "A pentest shows user A retrieving user B's documents through the RAG endpoint. What's the root cause and fix?", answer: "Retrieval isn't filtering by the authenticated owner/tenant (or trusts a client-supplied scope). Fix: make the access filter mandatory and derived from the authenticated identity, with no code path that queries the store without it." },
    ],
    deliverable: { type: "feature", title: "Isolated, access-controlled RAG", description: "RAG retrieval that mandatorily filters by the authenticated tenant/ACL (no unfiltered path), contains document injection, and applies a PII policy — with tests proving isolation." },
    completion: ["Cross-tenant retrieval is proven impossible.", "The access filter is mandatory and identity-derived.", "Document injection is contained and a PII policy applied.", ...baseCompletion],
  }),

  day({
    day: 72,
    topic: "Hybrid Search & Reranking",
    summary: "Combine keyword and vector search and rerank results to beat pure semantic retrieval.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 67 retrieval"],
    dependsOn: [67],
    objectives: [
      "Explain when keyword (lexical) search beats vector search and vice versa.",
      "Combine lexical and vector results (hybrid) via score fusion.",
      "Add a reranking step to reorder candidates by relevance.",
      "Measure whether hybrid/rerank improves retrieval on your data.",
    ],
    theory: [
      { kind: "concept", heading: "Why hybrid", body: "Vector search excels at meaning/paraphrase but can miss exact terms (names, codes, acronyms); keyword/lexical search (e.g. BM25) nails exact terms but misses paraphrase. Hybrid search runs both and fuses the scores (e.g. reciprocal rank fusion), getting the best of each. It's often a large, cheap retrieval win." },
      { kind: "concept", heading: "Reranking", body: "Retrieval (vector/hybrid) is recall-oriented: get a candidate set fast. A reranker (a cross-encoder or LLM) then scores query–candidate pairs more precisely and reorders the top candidates, improving precision at the top where it matters most for the prompt. Retrieve broad, rerank narrow." },
    ],
    examples: [
      { title: "Reciprocal rank fusion (sketch)", code: `function rrf(lists: string[][], k = 60): Map<string, number> {
  const scores = new Map<string, number>();
  for (const list of lists)
    list.forEach((id, rank) => scores.set(id, (scores.get(id) ?? 0) + 1 / (k + rank + 1)));
  return scores; // higher = better; sort ids by this fused score
}
// fuse(vectorResults, keywordResults) -> candidates -> optional rerank(top N)`, explanation: "RRF fuses lexical and vector rankings without tuning weights; an optional reranker then sharpens the top results." },
    ],
    resources: [
      res("pinecone", "Read hybrid search and reranking guidance.", "reference"),
      res("pgvector", "Combine full-text search with vector distance.", "reference"),
      res("chroma", "Read hybrid/rerank patterns.", "reference"),
    ],
    exercises: [
      { title: "Add hybrid search", problem: "Implement keyword search alongside vector search and fuse them with RRF; test on queries with exact terms and paraphrases.", requirements: ["Lexical + vector retrieval", "RRF fusion", "Test exact-term and paraphrase queries"], expectedOutput: "Hybrid retrieves both exact-term and paraphrase matches better than either alone.", difficulty: "hard", completionCriteria: ["Both query types improved", "Fusion implemented"], hints: ["SQLite/Postgres FTS for lexical", "RRF avoids weight tuning"] },
      { title: "Add a reranker", problem: "Retrieve a broad candidate set, then rerank the top N with an LLM or cross-encoder; compare top-k relevance before/after.", requirements: ["Broad retrieval", "Rerank top N", "Compare precision@k"], expectedOutput: "Reranking improves the relevance of the top results.", difficulty: "hard", completionCriteria: ["Top-k precision improves", "Reranker integrated"], hints: ["Rerank only the top ~20, not everything (cost)", "You'll quantify this on Day 74"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Give a query type where keyword search beats vector search, and one where the reverse holds.", answer: "Keyword wins for exact terms the model may not embed distinctively (product SKUs, error codes, rare names). Vector wins for paraphrased/semantic queries where wording differs from the source. Hybrid captures both." },
      { type: "technical", prompt: "What's the difference between retrieval and reranking, and why use both?", answer: "Retrieval (vector/hybrid) is fast and recall-oriented — it fetches a candidate set. Reranking scores query–candidate pairs more precisely (a heavier model) and reorders the top candidates for precision. Using both means you cast a wide net cheaply, then sharpen the top where prompt space is limited." },
      { type: "scenario", prompt: "Semantic search misses when users search by exact product code. What retrieval change fixes it cheaply?", answer: "Add lexical/keyword search and fuse it with vector results (hybrid, e.g. via RRF). The keyword side matches the exact code while the vector side handles paraphrases — a low-cost, high-impact fix." },
    ],
    deliverable: { type: "feature", title: "Hybrid retrieval + reranking", description: "Retrieval combining lexical and vector search via RRF with an optional reranking step, shown to improve both exact-term and paraphrase queries and top-k precision." },
    completion: ["Hybrid search improves exact-term and paraphrase retrieval.", "A reranker improves top-k precision.", "You can explain retrieve-broad-then-rerank.", ...baseCompletion],
  }),

  day({
    day: 73,
    topic: "Query Transformation: Rewriting, Multi-Query & HyDE",
    summary: "Transform the user's question into better retrieval queries to find more relevant context.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 69 RAG", "Day 72 hybrid"],
    dependsOn: [69, 72],
    objectives: [
      "Rewrite vague or conversational queries into retrieval-optimised ones.",
      "Use multi-query expansion to cover different phrasings.",
      "Apply HyDE (hypothetical document embeddings) and know its trade-offs.",
      "Decide when query transformation is worth the added cost/latency.",
    ],
    theory: [
      { kind: "concept", heading: "The query often isn't the best retrieval key", body: "Users ask vaguely, conversationally, or with pronouns referencing earlier turns. The raw query may retrieve poorly. Transformations help: rewrite (clarify/expand using conversation context), multi-query (generate several phrasings and union their results), and HyDE (generate a hypothetical answer and embed that, since an answer is often closer to the source chunk than the question is)." },
      { kind: "tradeoffs", heading: "Cost vs recall", body: "Transformations add LLM calls (cost/latency) before retrieval. They help most on hard/ambiguous queries and conversational follow-ups; on clear queries they add little. Apply selectively (e.g. when retrieval scores are low) and measure the recall gain against the cost." },
    ],
    examples: [
      { title: "Multi-query expansion (sketch)", code: `const variants = await generateVariants(query, 3); // 3 rephrasings
const results = await Promise.all(variants.map((v) => retrieve(v, tenant)));
const fused = fuseAndDedupe(results.flat());        // union + RRF + dedupe by id
// Optionally rerank the fused set (Day 72)`, explanation: "Several phrasings retrieve complementary chunks; fusing/deduping raises recall for ambiguous queries." },
    ],
    resources: [
      res("langchain", "Read query transformation / multi-query retrievers.", "reference"),
      res("pinecone", "Read query rewriting / HyDE explanations.", "reference"),
      res("anthropic", "Reference using the model to improve retrieval queries.", "reference"),
    ],
    exercises: [
      { title: "Rewrite + multi-query", problem: "Add conversational query rewriting and multi-query expansion, and show improved retrieval on ambiguous/follow-up questions.", requirements: ["Rewrite using recent turns", "Generate N variants", "Fuse/dedupe results", "Compare recall vs raw query"], expectedOutput: "Ambiguous and follow-up questions retrieve better than with the raw query.", difficulty: "hard", completionCriteria: ["Follow-ups resolved", "Recall improves"], hints: ["Resolve pronouns with history", "Dedupe by chunk id after fusing"] },
      { title: "Try HyDE", problem: "Implement HyDE (embed a generated hypothetical answer) and compare retrieval against embedding the raw query.", requirements: ["Generate a hypothetical answer", "Embed and retrieve with it", "Compare to raw-query retrieval", "Note cost"], expectedOutput: "A comparison showing when HyDE helps and its cost.", difficulty: "medium", completionCriteria: ["HyDE implemented", "Trade-off assessed"], hints: ["Keep the hypothetical short", "Helps most when answers ≠ question phrasing"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why can a generated hypothetical answer (HyDE) retrieve better than the raw question?", answer: "Source chunks are usually written as answers/statements, not questions; a hypothetical answer is phrased more like the target text, so its embedding often sits closer to the relevant chunks than the question's embedding does — improving retrieval." },
      { type: "technical", prompt: "How does multi-query expansion improve recall?", answer: "It generates several phrasings of the query, retrieves for each, and unions/fuses the results, so chunks that only match a particular phrasing are still found. This broadens coverage for ambiguous queries at the cost of extra retrievals." },
      { type: "scenario", prompt: "A user asks 'what about returns?' as a follow-up and retrieval fails. Which transformation fixes it and how?", answer: "Query rewriting using conversation history: rewrite the elliptical follow-up into a self-contained query (e.g. 'what is the return policy for the product discussed earlier?') so retrieval has enough to match on." },
    ],
    deliverable: { type: "feature", title: "Query transformation for RAG", description: "Conversational query rewriting and multi-query expansion (with fusion/dedupe), plus a HyDE experiment, shown to improve retrieval on ambiguous/follow-up questions." },
    completion: ["Follow-up/ambiguous queries retrieve better after transformation.", "HyDE's benefit and cost are assessed.", "You apply transformations selectively with cost in mind.", ...baseCompletion],
  }),

  day({
    day: 74,
    topic: "RAG Evaluation I: Retrieval Metrics",
    summary: "Measure retrieval objectively with recall@k, precision, and MRR against a labelled set.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 69 RAG", "Day 47 eval mindset"],
    dependsOn: [69, 47],
    objectives: [
      "Build a labelled evaluation set mapping queries to relevant chunks.",
      "Compute recall@k, precision@k, and MRR for retrieval.",
      "Diagnose retrieval failures from the metrics.",
      "Use metrics to compare retrieval configurations objectively.",
    ],
    theory: [
      { kind: "concept", heading: "Measuring retrieval", body: "Since retrieval bounds RAG quality, you measure it directly. Build a gold set: queries paired with the chunk(s) that should be retrieved. Then compute recall@k (did the relevant chunk appear in the top k?), precision@k (how many of the top k are relevant?), and MRR (how high did the first relevant result rank?). These turn retrieval tuning into measured engineering." },
      { kind: "mistakes", heading: "Retrieval-eval mistakes", body: "No gold set (can't measure), tiny/unrepresentative sets (noisy), evaluating only on queries you tuned for (overfit), and optimising generation while retrieval is the real problem." },
    ],
    examples: [
      { title: "Recall@k and MRR (sketch)", code: `function recallAtK(retrievedIds: string[], relevant: Set<string>, k: number) {
  return retrievedIds.slice(0, k).some((id) => relevant.has(id)) ? 1 : 0; // per-query; average over set
}
function reciprocalRank(retrievedIds: string[], relevant: Set<string>) {
  const i = retrievedIds.findIndex((id) => relevant.has(id));
  return i === -1 ? 0 : 1 / (i + 1); // MRR = mean of this over the set
}`, explanation: "Per-query metrics averaged over a gold set give recall@k and MRR — objective retrieval quality." },
    ],
    resources: [
      res("pinecone", "Read retrieval evaluation metrics (recall/precision/MRR).", "reference"),
      res("langchain", "Read retrieval evaluation tooling.", "reference"),
      res("ragSurvey", "Context on evaluating retrieval.", "reference"),
    ],
    exercises: [
      { title: "Build a retrieval gold set + metrics", problem: "Create a labelled set (queries → relevant chunk ids) and compute recall@k, precision@k, and MRR for your current retrieval.", requirements: ["≥15 labelled queries", "Compute all three metrics", "Report aggregates", "Store the set in version control"], expectedOutput: "Baseline retrieval metrics on a reproducible gold set.", difficulty: "hard", completionCriteria: ["Metrics computed over the set", "Set reproducible"], hints: ["Label a few relevant chunk ids per query", "Average per-query metrics"] },
      { title: "Config comparison", problem: "Compare two retrieval configs (e.g. vector-only vs hybrid, or two chunk sizes) on the gold set and pick the winner.", requirements: ["Two configs", "Same gold set", "Compare metrics", "A justified choice"], expectedOutput: "A data-backed retrieval configuration decision.", difficulty: "medium", completionCriteria: ["Same set for both", "Decision supported"], hints: ["Reuse Days 65/72 variants", "Watch precision vs recall trade-offs"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why evaluate retrieval separately from generation?", answer: "Because RAG quality is bounded by retrieval: if the right chunks aren't retrieved, no prompt can produce a correct grounded answer. Measuring retrieval directly (recall@k, precision, MRR) isolates and fixes the most common root cause before touching generation." },
      { type: "technical", prompt: "What do recall@k and MRR each tell you?", answer: "Recall@k: whether a relevant chunk appears anywhere in the top k (coverage). MRR: how highly the first relevant chunk is ranked (1/rank, averaged) — rewarding getting the right result near the top, which matters when prompt space is limited." },
      { type: "scenario", prompt: "Your RAG answers are wrong and recall@5 is only 40%. What does that point to?", answer: "A retrieval problem — 60% of the time the relevant chunk isn't even in the top 5, so generation can't ground on it. Fix retrieval (chunking, hybrid, k/threshold, query transformation) before blaming the prompt." },
    ],
    deliverable: { type: "tests", title: "Retrieval evaluation harness", description: "A version-controlled gold set and a harness computing recall@k, precision@k, and MRR, used to compare two retrieval configurations." },
    completion: ["A reproducible retrieval gold set exists.", "recall@k, precision@k, and MRR are computed.", "Two retrieval configs are compared with data.", ...baseCompletion],
  }),

  day({
    day: 75,
    topic: "RAG Evaluation II: Generation Metrics & LLM-as-Judge",
    summary: "Measure answer faithfulness and relevance, including automated LLM-based grading.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 74 retrieval metrics", "Day 70 faithfulness"],
    dependsOn: [74, 70],
    objectives: [
      "Define generation metrics: faithfulness, answer relevance, and completeness.",
      "Implement LLM-as-judge grading with clear rubrics.",
      "Calibrate the judge against human labels and know its pitfalls.",
      "Report an end-to-end RAG quality scorecard.",
    ],
    theory: [
      { kind: "concept", heading: "Grading generated answers", body: "Beyond retrieval, you measure the answer: faithfulness (claims supported by context), answer relevance (does it address the question), and completeness. Since these are hard to check with exact match, LLM-as-judge is common: a model scores answers against a rubric and the sources. It scales human judgement but must be used carefully." },
      { kind: "mistakes", heading: "LLM-judge pitfalls", body: "Trusting the judge blindly (judges have biases — length, position, self-preference), vague rubrics (inconsistent scores), no calibration against human labels, and using the same model/prompt style that generated the answer as its own judge without checks." },
    ],
    examples: [
      { title: "Faithfulness judge (sketch)", language: "text", code: `judge system: Given the CONTEXT and an ANSWER, score faithfulness 1-5:
5 = every claim is directly supported by the context;
1 = contains claims not supported by the context.
Return JSON {score, unsupported_claims:[...]}. Be strict; cite the unsupported parts.`, explanation: "A clear, strict rubric with structured output makes the judge consistent and auditable — then calibrate it against human labels." },
    ],
    resources: [
      res("anthropic", "Read LLM-as-judge / evaluation guidance."),
      res("langchain", "Read RAG evaluators (faithfulness/relevance).", "reference"),
      res("openai", "Read evals and model-graded evaluation.", "reference"),
    ],
    exercises: [
      { title: "Build an LLM judge", problem: "Implement faithfulness and answer-relevance judges with strict rubrics and structured output over your RAG answers.", requirements: ["Rubrics for faithfulness + relevance", "Structured (validated) judge output", "Run over your eval questions", "Aggregate scores"], expectedOutput: "Automated faithfulness/relevance scores across your eval set.", difficulty: "hard", completionCriteria: ["Judges return structured scores", "Aggregates reported"], hints: ["Give the judge the context + answer", "Validate judge JSON with Zod"] },
      { title: "Calibrate the judge", problem: "Hand-label ~10 answers and compare your labels to the judge's scores; note agreement and biases.", requirements: ["Human labels for ~10 answers", "Compare to judge scores", "Note agreement + any bias"], expectedOutput: "A calibration check showing how far to trust the judge.", difficulty: "medium", completionCriteria: ["Agreement assessed", "Biases noted"], hints: ["Look for length/position bias", "Disagreements reveal rubric gaps"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why use LLM-as-judge for RAG generation metrics instead of exact match?", answer: "Answer quality (faithfulness, relevance, completeness) is open-ended and can be phrased many valid ways, so exact/string match fails. An LLM judge with a rubric can assess whether claims are supported and the question is addressed, scaling human-like judgement across many answers." },
      { type: "technical", prompt: "Name two biases of LLM judges and how to mitigate them.", answer: "Length bias (favouring longer answers) and position/self bias (favouring the first option or its own style). Mitigate with strict rubrics, structured output, randomising order, and calibrating against human labels so you know the judge's reliability." },
      { type: "scenario", prompt: "Your judge rates answers highly but users complain they're wrong. What should you check?", answer: "Calibrate the judge against human labels — it may be miscalibrated or biased. Also verify faithfulness specifically (claims supported by context) and check retrieval metrics; a lenient judge or a vague rubric can mask real faithfulness problems." },
    ],
    deliverable: { type: "tests", title: "RAG generation eval + scorecard", description: "LLM-as-judge faithfulness/relevance evaluators with strict rubrics and validated output, calibrated against human labels, producing an end-to-end RAG quality scorecard." },
    completion: ["Faithfulness and relevance are scored automatically.", "The judge is calibrated against human labels.", "An end-to-end RAG scorecard (retrieval + generation) exists.", ...baseCompletion],
  }),

  day({
    day: 76,
    topic: "Evaluation-Driven RAG Improvement",
    summary: "Close the loop: use retrieval and generation metrics to drive targeted improvements.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Days 74, 75"],
    dependsOn: [74, 75],
    objectives: [
      "Diagnose whether a RAG failure is a retrieval or generation problem from metrics.",
      "Apply targeted fixes (chunking, hybrid/rerank, query transform, prompt) and re-measure.",
      "Avoid regressions by always comparing on the fixed eval set.",
      "Prioritise improvements by impact.",
    ],
    theory: [
      { kind: "concept", heading: "Metrics localise the fix", body: "The scorecard tells you where to work: low recall@k ⇒ retrieval (chunking, hybrid, query transform); good recall but low faithfulness ⇒ generation (prompt grounding, threshold); good faithfulness but low relevance ⇒ the right facts, wrong framing (prompt). Diagnosing from metrics prevents random tweaking." },
      { kind: "concept", heading: "Iterate with guardrails", body: "Make one change, re-run the full eval, compare to baseline. Keep changes that improve the target metric without regressing others; revert the rest. This disciplined loop (change → measure → keep/revert) is how production RAG actually improves." },
    ],
    examples: [
      { title: "Diagnosis table", language: "text", code: `recall@5 low            -> fix retrieval (chunking / hybrid / query rewrite)
recall ok, faithfulness low -> fix grounding prompt / raise score threshold
faithful but irrelevant -> fix answer framing / query understanding
high cost, quality ok   -> trim context / cheaper model (re-check quality)`, explanation: "Each symptom maps to a targeted intervention — the scorecard turns debugging into a decision table." },
    ],
    resources: [
      res("langchain", "Read eval-driven iteration patterns.", "reference"),
      res("pinecone", "Read improving retrieval from metrics.", "reference"),
      res("anthropic", "Read iterating on grounded-generation quality.", "reference"),
    ],
    exercises: [
      { title: "Diagnose and fix", problem: "From your scorecard, identify the biggest weakness, apply a targeted fix, and prove improvement on the full eval set.", requirements: ["Diagnose retrieval vs generation", "Apply one targeted change", "Re-run full eval", "Show no regression elsewhere"], expectedOutput: "A measured improvement in the target metric with no regressions.", difficulty: "stretch", completionCriteria: ["Correct diagnosis", "Measured improvement", "No regression"], hints: ["Use the diagnosis table", "Change one thing at a time"] },
      { title: "Improvement log", problem: "Keep a log of changes with before/after metrics to build an improvement narrative.", requirements: ["≥3 logged iterations", "Before/after metrics each", "Kept vs reverted noted"], expectedOutput: "A dated improvement log showing eval-driven progress.", difficulty: "easy", completionCriteria: ["Each entry has metrics", "Decisions recorded"], hints: ["Note why you kept/reverted", "This is portfolio evidence"] },
    ],
    questions: [
      { type: "conceptual", prompt: "How do you tell whether a RAG failure is a retrieval or a generation problem?", answer: "Check the metrics: low recall@k means the relevant chunks aren't retrieved (retrieval problem); good recall but low faithfulness/relevance means the context was there but the answer went wrong (generation/prompt problem). The scorecard localises the fix." },
      { type: "technical", prompt: "Why always compare changes on the same fixed eval set?", answer: "To attribute improvement to the change (not to different/easier inputs) and to catch regressions in other metrics. A fixed set makes before/after comparisons valid and progress objective rather than anecdotal." },
      { type: "scenario", prompt: "Recall@5 is high but faithfulness is low. Which fixes are on-target and which aren't?", answer: "On-target: tighten the grounding prompt and/or raise the score threshold (a generation/grounding issue). Off-target: changing chunking or adding hybrid search — retrieval is already finding the right chunks, so retrieval fixes won't help." },
    ],
    deliverable: { type: "documentation", title: "Eval-driven RAG improvement", description: "A measured improvement to the biggest weakness (correctly diagnosed, no regressions) and a dated improvement log with before/after metrics." },
    completion: ["A weakness is correctly diagnosed from metrics.", "A targeted fix improves the metric with no regression.", "An improvement log with before/after metrics exists.", ...baseCompletion],
  }),

  day({
    day: 77,
    topic: "RAG Caching & Cost Control",
    summary: "Cut RAG cost and latency with embedding/result caching and prompt-context discipline.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 69 RAG", "Day 24 cost"],
    dependsOn: [69, 24],
    objectives: [
      "Identify RAG cost drivers (embedding, retrieval, generation tokens).",
      "Cache embeddings and retrieval/answer results safely.",
      "Control context size to reduce generation cost.",
      "Measure savings without hurting quality (eval-checked).",
    ],
    theory: [
      { kind: "concept", heading: "RAG cost drivers", body: "RAG costs: embedding the query, the vector query, and (dominant) the generation tokens — which scale with how much context you stuff in. Levers: cache query embeddings and answers for repeated queries, cache ingestion embeddings (don't re-embed unchanged chunks), keep top-k and chunk sizes tight, and use prompt caching for static system/context where supported." },
      { kind: "mistakes", heading: "Caching mistakes", body: "Caching per-user answers across tenants (leakage), stale caches after content changes (serve wrong answers — invalidate on re-ingest), caching non-deterministic answers as if canonical, and ignoring that most cost is generation tokens, not embeddings." },
    ],
    examples: [
      { title: "Tenant-scoped answer cache (sketch)", code: `const key = hash(\`\${tenant}:\${normalise(query)}\`);     // tenant in the key -> no leakage
const cached = await cache.get(key);
if (cached && !await corpusChangedSince(tenant, cached.at)) return cached.value; // invalidate on change
const answer = await rag(query, tenant);
await cache.set(key, { value: answer, at: Date.now() });`, explanation: "Tenant-scoped keys prevent cross-user leakage; invalidating on corpus change avoids serving stale answers." },
    ],
    resources: [
      res("anthropic", "Read prompt caching and token-cost guidance.", "reference"),
      res("redis", "Read caching patterns and TTL/invalidation.", "reference"),
      res("openai", "Read cost optimisation for generation.", "reference"),
    ],
    exercises: [
      { title: "Add safe caching", problem: "Cache query embeddings and tenant-scoped answers with invalidation on corpus change, and measure latency/cost savings.", requirements: ["Embedding cache", "Tenant-scoped answer cache", "Invalidate on re-ingest", "Measure savings"], expectedOutput: "Repeated queries are faster/cheaper with no cross-tenant leakage or stale answers.", difficulty: "hard", completionCriteria: ["Savings measured", "No leakage/staleness"], hints: ["Put tenant in the cache key", "Track corpus version/timestamp"] },
      { title: "Context diet", problem: "Reduce top-k/chunk size and confirm cost drops without hurting quality on the eval set.", requirements: ["Trim k and/or chunk size", "Re-run the RAG eval", "Compare cost + quality"], expectedOutput: "Lower generation cost with quality maintained (eval-verified).", difficulty: "medium", completionCriteria: ["Cost down", "Quality held (measured)"], hints: ["Reranking lets you use a smaller k", "Re-check faithfulness/relevance"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Which part of RAG usually dominates cost, and what controls it?", answer: "Generation tokens, which scale with how much retrieved context you include in the prompt. Controlling it means tight top-k, right-sized chunks, reranking to use fewer chunks, and prompt caching for static parts — not just caching embeddings." },
      { type: "technical", prompt: "Why must a RAG answer cache key include the tenant, and when must it be invalidated?", answer: "Including the tenant prevents serving one tenant's cached answer to another (leakage). It must be invalidated when that tenant's corpus changes (re-ingest/update), otherwise it serves stale answers reflecting old content." },
      { type: "scenario", prompt: "You cached answers and cut cost, but users now sometimes get outdated information. What went wrong?", answer: "Cache invalidation: answers weren't invalidated when the underlying documents changed. Add a corpus version/timestamp check (or invalidate on re-ingest) so stale cached answers aren't served after content updates." },
    ],
    deliverable: { type: "feature", title: "Cost-optimised RAG", description: "Safe embedding and tenant-scoped answer caching with change-based invalidation, plus context-size trimming, with measured savings and eval-verified quality." },
    completion: ["Caching reduces latency/cost without leakage or staleness.", "Context size is trimmed with quality maintained (eval-verified).", "You can name RAG's dominant cost driver.", ...baseCompletion],
  }),

  day({
    day: 78,
    topic: "Integrating RAG as an Agent Tool",
    summary: "Expose RAG as a search_knowledge tool so the agent can ground its answers on retrieval.",
    tracks: [T.agent, T.app, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 69 RAG", "Day 36 registry"],
    dependsOn: [69, 36, 48],
    objectives: [
      "Wrap RAG retrieval as an agent tool returning cited chunks.",
      "Let the agent decide when to retrieve vs answer directly.",
      "Combine knowledge retrieval with the commerce tools from Phase 2.",
      "Preserve citations and access control through the tool.",
    ],
    theory: [
      { kind: "architecture", heading: "RAG as a tool", body: "Instead of a fixed retrieve-then-generate pipeline, expose retrieval as a tool (search_knowledge) the agent can call when it decides it needs grounding. This unifies RAG with the Phase 2 agent: the model reasons, retrieves when useful, and can combine knowledge lookups with actions (e.g. look up a return policy, then start a return). The tool returns cited chunks; access control stays in retrieval." },
      { kind: "tradeoffs", heading: "Tool-based vs pipeline RAG", body: "Pipeline RAG always retrieves (simple, predictable, good for pure Q&A). Tool-based RAG lets the agent retrieve selectively and interleave with actions (flexible, better for mixed tasks) but adds a decision the model can get wrong. Many systems use pipeline RAG for Q&A and tool-based RAG inside agents." },
    ],
    examples: [
      { title: "search_knowledge tool", code: `const searchKnowledge: Tool<{ query: string }> = {
  name: "search_knowledge",
  description: "Search the knowledge base for facts/policies. Use when you need grounded information you don't already have.",
  input: z.object({ query: z.string() }),
  async run({ query }, ctx) {
    const chunks = await retrieve(query, ctx.tenant, 5, 0.3); // access control preserved
    return { chunks: chunks.map((c, i) => ({ n: i + 1, source: c.source, text: c.text })) };
  },
};`, explanation: "Retrieval becomes a cited, access-controlled tool the agent calls on demand, combinable with action tools." },
    ],
    resources: [
      res("anthropicTools", "Reference tool integration for retrieval."),
      res("langgraph", "Read agentic RAG patterns.", "reference"),
      res("ragSurvey", "Context for retrieval-in-the-loop.", "reference"),
    ],
    exercises: [
      { title: "Build search_knowledge", problem: "Add a RAG retrieval tool to your agent registry that returns cited, access-controlled chunks, and let the agent use it.", requirements: ["Tool wraps retrieve()", "Returns cited chunks", "Access control preserved (tenant)", "Registered in the agent"], expectedOutput: "The agent retrieves grounding when it needs it and answers with citations.", difficulty: "hard", completionCriteria: ["Agent uses the tool appropriately", "Citations + access control preserved"], hints: ["ctx carries tenant into retrieve", "Describe when to use it"] },
      { title: "Knowledge + action task", problem: "Give the agent a task needing both a knowledge lookup and an action (e.g. 'what's the return window, and start a return for my last order').", requirements: ["A mixed knowledge+action task", "Agent retrieves then acts", "Citations for the knowledge part"], expectedOutput: "The agent combines a cited policy lookup with a guarded action.", difficulty: "stretch", completionCriteria: ["Both tool types used", "Grounded + safe"], hints: ["Reuse commerce tools from Phase 2", "Keep guardrails/approval on the action"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What's the advantage of exposing RAG as a tool rather than a fixed pipeline inside an agent?", answer: "It lets the agent retrieve selectively (only when it needs grounding) and interleave knowledge lookups with actions in a single reasoning loop — enabling mixed tasks (look something up, then do something) that a fixed retrieve-then-generate pipeline can't express." },
      { type: "technical", prompt: "How are citations and access control preserved when RAG becomes a tool?", answer: "The tool returns chunks with their source metadata (citations) and performs retrieval with the authenticated tenant/ACL filter from its context (access control), exactly as the pipeline did — the tool boundary doesn't bypass either." },
      { type: "scenario", prompt: "When would you still prefer fixed pipeline RAG over the tool-based approach?", answer: "For pure, high-volume Q&A where every request should retrieve and ground — the pipeline is simpler, predictable, and cheaper (no model decision about whether to retrieve). Tool-based RAG shines when retrieval must mix with actions and reasoning." },
    ],
    deliverable: { type: "feature", title: "RAG as an agent tool", description: "A search_knowledge tool returning cited, access-controlled chunks, used by the agent to ground answers and combine knowledge lookups with guarded commerce actions." },
    completion: ["The agent retrieves grounding on demand via the tool.", "Citations and access control are preserved through the tool.", "A mixed knowledge+action task works safely.", ...baseCompletion],
  }),

  day({
    day: 79,
    topic: "Advanced Retrieval: Parent-Child & Semantic Chunking",
    summary: "Improve retrieval precision and context with hierarchical and semantic chunking strategies.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 65 chunking", "Day 74 retrieval metrics"],
    dependsOn: [65, 74],
    objectives: [
      "Implement parent-child (small-to-big) retrieval: match on small chunks, return larger context.",
      "Apply semantic chunking (split on meaning shifts) where it helps.",
      "Attach richer metadata (titles, sections) to improve filtering and context.",
      "Validate advanced strategies with retrieval metrics.",
    ],
    theory: [
      { kind: "concept", heading: "Small-to-big retrieval", body: "A tension: small chunks match precisely but lack surrounding context; large chunks have context but match imprecisely. Parent-child retrieval resolves it: index small child chunks for precise matching, but return their larger parent (section) as context. You get precise retrieval and rich grounding." },
      { kind: "tradeoffs", heading: "Semantic chunking", body: "Semantic chunking splits where the topic actually shifts (via embedding similarity between sentences) rather than at fixed sizes, producing more coherent units. It's more expensive to compute and not always better than good structure-aware splitting — validate with metrics rather than assuming it wins." },
    ],
    examples: [
      { title: "Parent-child retrieval (sketch)", language: "text", code: `index:   child chunks (small, precise) -> vector store, each with parentId
retrieve: match child chunks by similarity
return:  the parent section(s) of the matched children as context
=> precise matching + full-context grounding`, explanation: "Match small, return big: precise retrieval with enough surrounding context to answer well." },
    ],
    resources: [
      res("langchain", "Read parent-document / small-to-big retrievers."),
      res("pinecone", "Read advanced chunking strategies.", "reference"),
      res("chroma", "Read metadata-rich retrieval.", "reference"),
    ],
    exercises: [
      { title: "Parent-child retrieval", problem: "Implement small-to-big retrieval and compare metrics/answer quality against flat chunking.", requirements: ["Index child chunks with parentId", "Return parents as context", "Compare recall/precision + answer quality", "Use the Day 74 gold set"], expectedOutput: "Improved grounding/precision vs flat chunking, shown via metrics.", difficulty: "stretch", completionCriteria: ["Parent context returned", "Metrics compared"], hints: ["Store parentId in child metadata", "Fetch parents after matching children"] },
      { title: "Semantic chunking trial", problem: "Try semantic chunking on a document and evaluate whether it beats structure-aware chunking on your gold set.", requirements: ["Semantic split implementation", "Metric comparison vs Day 65 chunker", "A conclusion"], expectedOutput: "A data-backed verdict on semantic chunking for your data.", difficulty: "medium", completionCriteria: ["Fair comparison", "Verdict justified"], hints: ["Split where adjacent-sentence similarity drops", "Validate, don't assume it wins"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What problem does parent-child (small-to-big) retrieval solve?", answer: "The precision-vs-context trade-off in chunk size: small chunks match precisely but lack context, large ones have context but match imprecisely. Matching on small child chunks while returning their larger parent gives both precise retrieval and rich grounding context." },
      { type: "technical", prompt: "How does semantic chunking differ from fixed-size/structure-aware chunking?", answer: "It splits where the content's meaning actually shifts (e.g. where embedding similarity between adjacent sentences drops) rather than at fixed character counts or purely structural boundaries, aiming for more topically coherent chunks — at higher compute cost and not always better." },
      { type: "scenario", prompt: "Matches are precise but answers lack needed surrounding detail. Which advanced strategy helps and why?", answer: "Parent-child retrieval: keep matching on the precise small chunks, but return their larger parent sections as context, so the generator has the surrounding detail it needs while retrieval stays precise." },
    ],
    deliverable: { type: "feature", title: "Advanced chunking & retrieval", description: "Parent-child (small-to-big) retrieval with richer metadata, plus a validated semantic-chunking trial, compared against flat chunking on the retrieval gold set." },
    completion: ["Parent-child retrieval improves grounding (metric-shown).", "A semantic-chunking trial is validated with metrics.", "Richer metadata improves filtering/context.", ...baseCompletion],
  }),

  day({
    day: 80,
    topic: "Grounding the Commerce Assistant with Product Knowledge",
    summary: "Give the Phase 2 assistant a RAG knowledge base of product info and policies.",
    tracks: [T.shopify, T.agent, T.app],
    difficulty: "advanced",
    prerequisites: ["Day 78 RAG tool", "Day 52 assistant"],
    dependsOn: [78, 52],
    objectives: [
      "Ingest product descriptions, FAQs, and policies into the knowledge base.",
      "Let the assistant answer product/policy questions with cited grounding.",
      "Combine grounded answers with commerce actions in one agent.",
      "Keep per-tenant isolation across both tools and knowledge.",
    ],
    theory: [
      { kind: "applications", heading: "Knowledge + action commerce assistant", body: "A real shopping assistant must both act (search/cart/order) and answer grounded questions ('is this machine-washable?', 'what's the return policy?'). Combining the Phase 2 commerce tools with the Phase 3 RAG tool yields an assistant that looks up facts with citations and takes guarded actions — a strong portfolio piece and a preview of the Shopify integration (Phase 5)." },
      { kind: "mistakes", heading: "Integration mistakes", body: "Knowledge and commerce using inconsistent tenant scoping (leakage on one side), ungrounded product claims (hallucinated specs), and letting knowledge answers bypass the action guardrails when a question implies an action." },
    ],
    examples: [
      { title: "Grounded answer + action (flow)", language: "text", code: `user: "Is the X mug dishwasher safe, and if so order 2."
agent: search_knowledge("X mug dishwasher safe") -> cited spec
       -> if yes: add_to_cart (guarded) -> create_order (approval if high value)
answer cites the spec source and confirms the action.`, explanation: "The assistant grounds the factual part (cited) and performs the action through the existing guardrails/approval." },
    ],
    resources: [
      res("shopifyAdmin", "Preview product/metafield data these will mirror (Phase 5).", "reference"),
      res("anthropicTools", "Reference combining retrieval + action tools.", "reference"),
      res("chroma", "Reference the knowledge ingestion.", "reference"),
    ],
    exercises: [
      { title: "Ingest commerce knowledge", problem: "Ingest product descriptions, FAQs, and policies (per tenant) and expose them via search_knowledge to the assistant.", requirements: ["Ingest with tenant metadata", "search_knowledge returns cited chunks", "Assistant answers product/policy questions grounded"], expectedOutput: "The assistant answers product/policy questions with citations, scoped per tenant.", difficulty: "hard", completionCriteria: ["Grounded cited answers", "Tenant scoping on knowledge"], hints: ["Reuse your ingestion pipeline", "Tag chunks with tenant"] },
      { title: "Grounded answer drives an action", problem: "Build a task where a cited product fact leads to a guarded commerce action in one agent run.", requirements: ["Knowledge lookup (cited)", "Action through guardrails/approval", "Consistent tenant scoping"], expectedOutput: "One run grounds a fact and performs a safe action, both tenant-scoped.", difficulty: "stretch", completionCriteria: ["Both tools used safely", "Isolation consistent"], hints: ["Keep guardrails on the action", "Cite the knowledge used"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why combine RAG knowledge with commerce action tools in one assistant?", answer: "Real shopping involves both answering grounded questions (specs, policies) and taking actions (cart, order). Combining them lets one agent look up cited facts and act on them in a single conversation, matching how users actually shop — and previewing the Shopify integration." },
      { type: "technical", prompt: "What must stay consistent between the knowledge tool and the commerce tools?", answer: "Tenant/user scoping (access control): both the RAG retrieval and the commerce tools must enforce the same authenticated tenant/ownership, so there's no leakage on either side and actions/knowledge stay within the user's authorized scope." },
      { type: "scenario", prompt: "The assistant confidently states a product spec that's wrong. How does grounding fix this?", answer: "Route spec questions through search_knowledge so the answer is grounded in and cited from the actual product data, with instructions to answer only from retrieved context and decline if it's not there — eliminating invented specs." },
    ],
    deliverable: { type: "feature", title: "Knowledge-grounded commerce assistant", description: "The assistant answers product/policy questions with cited, tenant-scoped RAG grounding and can drive guarded commerce actions from those grounded facts in one agent run." },
    completion: ["The assistant answers product/policy questions with citations.", "Knowledge and actions share consistent tenant scoping.", "A grounded fact can drive a safe action in one run.", ...baseCompletion],
  }),

  day({
    day: 81,
    topic: "Revision & Integration: RAG",
    summary: "Consolidate Phase 3 — audit retrieval quality, security, and cost before the knowledge-assistant milestone.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Days 61–80"],
    isRevisionDay: true,
    dependsOn: [76, 77, 71],
    objectives: [
      "Audit the RAG stack for retrieval quality, isolation, faithfulness, and cost.",
      "Refactor the ingestion/retrieval/generation code for clarity and reuse.",
      "Confirm the eval scorecard meets a target before the milestone.",
      "Document the RAG architecture.",
    ],
    theory: [
      { kind: "concept", heading: "Consolidating RAG", body: "RAG has many interacting parts — ingestion, chunking, retrieval, grounding, evaluation, caching, isolation. Today you make them coherent: confirm the eval scorecard (retrieval + generation) is at target, that access control is enforced at retrieval, that costs are controlled, and that the code is clean and reusable for the milestone." },
      { kind: "mistakes", heading: "RAG debt", body: "An un-isolated retrieval path, a non-reproducible eval set, stale caches, and chunking/ingestion logic duplicated across scripts. These are the RAG-era equivalents of earlier phases' debt." },
    ],
    examples: [
      { title: "RAG audit checklist (excerpt)", language: "text", code: `[ ] Retrieval ALWAYS filters by authenticated tenant (no unfiltered path)
[ ] Eval scorecard reproducible; recall@k + faithfulness at target
[ ] Grounding prompt enforces citations + honest 'I don't know'
[ ] Caches tenant-scoped + invalidated on re-ingest
[ ] Ingestion idempotent; chunker/retriever shared (not duplicated)
[ ] Document content treated as untrusted (injection contained)`, explanation: "A concrete checklist turning RAG consolidation into verifiable tasks." },
    ],
    resources: [
      res("owaspTop10", "Re-apply access control to the RAG surface.", "reference"),
      res("langchain", "Re-check retrieval/eval best practices.", "reference"),
      res("anthropic", "Re-check grounding/faithfulness guidance.", "reference"),
    ],
    exercises: [
      { title: "RAG audit + refactor", problem: "Run the RAG checklist, fix gaps (especially isolation), and deduplicate ingestion/retrieval code.", requirements: ["Work through the checklist", "Fix isolation/cost/faithfulness gaps", "Deduplicate shared code", "Keep evals green"], expectedOutput: "A coherent, audited RAG stack with fixes committed.", difficulty: "hard", completionCriteria: ["No unfiltered retrieval", "Scorecard at target"], hints: ["Grep for retrieval calls missing a tenant filter", "Centralise chunker/retriever"] },
      { title: "Scorecard to target", problem: "Lift the weakest metric to a defined target and record the before/after.", requirements: ["Pick the weakest metric", "Targeted improvement", "Re-run full eval", "Record delta"], expectedOutput: "The scorecard meets the milestone target.", difficulty: "medium", completionCriteria: ["Target met", "No regressions"], hints: ["Use the Day 76 diagnosis table", "One change at a time"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is a reproducible eval scorecard essential before the RAG milestone?", answer: "Because RAG quality is otherwise invisible and easy to regress; a reproducible scorecard (retrieval + generation metrics on a fixed set) lets you confirm you're at target before the milestone and detect regressions during the build — turning 'seems good' into evidence." },
      { type: "technical", prompt: "What single security property must the RAG audit absolutely confirm, and how?", answer: "That retrieval always filters by the authenticated tenant/ACL with no unfiltered code path — confirmed by making the filter mandatory in the retrieval function and testing that one tenant can never retrieve another's chunks." },
      { type: "scenario", prompt: "You find ingestion logic copy-pasted across three scripts with slightly different chunking. Why fix it now?", answer: "Divergent chunking produces inconsistent retrieval quality and makes evals meaningless (different scripts index differently). Consolidating to one shared chunker/ingester ensures consistent, measurable behaviour before the milestone depends on it." },
    ],
    deliverable: { type: "documentation", title: "Phase 3 audit, refactor & RAG architecture doc", description: "A completed RAG audit with fixes (isolation, cost, faithfulness), deduplicated shared code, a scorecard at target, and a RAG architecture diagram." },
    completion: ["The RAG audit passes (isolation enforced, caches sound).", "The eval scorecard meets the milestone target.", "A RAG architecture diagram/doc exists.", ...baseCompletion],
  }),

  day({
    day: 82,
    topic: "Milestone Prep: Knowledge Assistant Scope & Evals",
    summary: "Define the Day 90 build and set up measurable retrieval/generation acceptance criteria.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 81 consolidation"],
    dependsOn: [81],
    objectives: [
      "Translate the Day 90 rubric into testable acceptance criteria incl. measurable retrieval eval.",
      "Scope the knowledge assistant and choose its corpus.",
      "Encode acceptance criteria as retrieval + generation eval tasks.",
      "Plan a demo showing grounding, citations, isolation, and 'I don't know'.",
    ],
    theory: [
      { kind: "concept", heading: "Measurable acceptance for RAG", body: "The Day 90 milestone explicitly requires measurable retrieval evaluation, so your acceptance criteria must include metric thresholds (e.g. recall@5 ≥ X, faithfulness ≥ Y) alongside behavioural criteria (citations, isolation, honest refusals). Encoding them as eval tasks gives an objective definition of done." },
      { kind: "mistakes", heading: "Scoping mistakes", body: "Vague 'answers questions' goals (unmeasurable), a corpus too large/messy to label, no isolation criterion, and a demo that only shows happy-path Q&A without citations, refusals, or isolation." },
    ],
    examples: [
      { title: "RAG acceptance criteria (excerpt)", language: "text", code: `[ ] recall@5 >= 0.8 and faithfulness >= 4/5 on the gold set
[ ] Every answer cites its sources; out-of-scope -> honest 'I don't know'
[ ] Tenant A cannot retrieve tenant B's documents
[ ] p50 latency and per-query cost within budget`, explanation: "Measurable thresholds plus behavioural criteria — a testable, objective definition of done for the knowledge assistant." },
    ],
    resources: [
      res("langchain", "Reference eval-as-acceptance for RAG.", "reference"),
      res("pinecone", "Reference target-setting for retrieval metrics.", "reference"),
      res("vitest", "Use for criteria-as-tests.", "reference"),
    ],
    exercises: [
      { title: "Criteria + gold set", problem: "Write the acceptance criteria (with metric thresholds) and ensure the gold set covers them.", requirements: ["Metric thresholds + behavioural criteria", "Gold set covers the criteria", "Rubric-mapped"], expectedOutput: "A measurable, testable definition of done for the milestone.", difficulty: "medium", completionCriteria: ["Thresholds defined", "Gold set covers criteria"], hints: ["Include an isolation criterion", "Include out-of-scope questions"] },
      { title: "Demo plan", problem: "Plan a demo showing a cited answer, an honest refusal, a cross-tenant isolation check, and the eval scorecard.", requirements: ["Demo script of the hard paths", "Scorecard included", "Isolation check included"], expectedOutput: "A demo plan that proves grounding, honesty, isolation, and measured quality.", difficulty: "easy", completionCriteria: ["Hard paths covered", "Scorecard shown"], hints: ["Show a refusal, not just a success", "Run the eval live or show results"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why must the knowledge-assistant milestone include metric thresholds, not just behaviours?", answer: "The rubric requires measurable retrieval evaluation; thresholds (recall@k, faithfulness) make quality objective and verifiable, so 'done' isn't a subjective impression but a passing scorecard on the gold set." },
      { type: "technical", prompt: "Which behavioural criteria should accompany the metric thresholds?", answer: "Citations on every answer, honest 'I don't know' for out-of-scope questions, and per-tenant isolation (one tenant can't retrieve another's documents) — plus latency/cost budgets. Metrics measure quality; these ensure correct, safe behaviour." },
      { type: "scenario", prompt: "Your corpus is huge and messy, making a gold set hard to build. How do you adjust scope?", answer: "Scope the corpus to a clean, representative subset you can label reliably, so the gold set and metrics are trustworthy. A smaller, well-labelled corpus with measurable quality beats a huge one you can't evaluate." },
    ],
    deliverable: { type: "documentation", title: "Knowledge-assistant scope, measurable criteria & demo plan", description: "Acceptance criteria with retrieval/generation metric thresholds and behavioural requirements, a scoped corpus, criteria encoded as eval tasks, and a demo plan covering the hard paths." },
    completion: ["Acceptance criteria include metric thresholds and behaviours.", "The gold set covers the criteria and corpus is scoped.", "A demo plan covers citations, refusals, isolation, and the scorecard.", ...baseCompletion],
  }),

  day({
    day: 83,
    topic: "Milestone Build I: Knowledge Assistant Core & Retrieval Quality",
    summary: "Build the knowledge assistant's ingestion, retrieval, and grounded generation to meet the metric thresholds.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 82 scope"],
    dependsOn: [82, 69, 74],
    objectives: [
      "Implement/finalise ingestion, retrieval (hybrid/rerank as needed), and grounded generation.",
      "Drive retrieval and faithfulness metrics to the acceptance thresholds.",
      "Ensure citations and honest refusals work.",
      "Commit incrementally against criteria.",
    ],
    theory: [
      { kind: "concept", heading: "Build to the metrics", body: "With thresholds defined, the build is metric-driven: implement, run the eval, and keep improving retrieval/generation (chunking, hybrid, rerank, query transform, grounding prompt) until recall@k and faithfulness hit target. The scorecard is both the acceptance gate and the guide for what to fix." },
      { kind: "mistakes", heading: "Build mistakes", body: "Tuning on the gold set until it overfits (keep a held-out slice), chasing faithfulness while recall is the real gap, and breaking isolation while optimising." },
    ],
    examples: [
      { title: "Metric-driven increment", language: "text", code: `run eval -> recall@5 = 0.62 (below 0.8 target)
diagnose -> retrieval gap -> add hybrid + query rewrite
run eval -> recall@5 = 0.84 (meets target); faithfulness check next
commit "knowledge-assistant: hybrid + rewrite to hit recall target"`, explanation: "Each increment targets a metric gap diagnosed from the scorecard, verified by re-running the eval." },
    ],
    resources: [
      res("pinecone", "Reference retrieval tuning to hit targets.", "reference"),
      res("anthropic", "Reference grounding for faithfulness.", "reference"),
      res("vitest", "Run the eval harness during the build.", "reference"),
    ],
    exercises: [
      { title: "Hit the retrieval/faithfulness targets", problem: "Build/tune the assistant until recall@k and faithfulness meet the acceptance thresholds on the gold set (with a held-out check).", requirements: ["Ingestion + retrieval + grounded generation", "Meet recall@k target", "Meet faithfulness target", "Held-out validation"], expectedOutput: "The scorecard meets the thresholds on both tuned and held-out slices.", difficulty: "stretch", completionCriteria: ["Thresholds met", "No overfit (held-out holds)"], hints: ["Diagnose before changing", "Keep a held-out slice untouched"] },
      { title: "Citations + refusals", problem: "Verify every answer cites sources and out-of-scope questions get honest refusals.", requirements: ["Citations on all answers", "Refusal on out-of-scope", "Spot-check faithfulness"], expectedOutput: "Cited answers in-scope; honest refusals out-of-scope.", difficulty: "medium", completionCriteria: ["Citations present", "Refusals correct"], hints: ["Reuse Day 70 grounding", "Include out-of-scope in the check"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why keep a held-out slice of the gold set during the milestone build?", answer: "To detect overfitting: if you tune everything against the whole set, high scores may not generalise. A held-out slice you don't tune on validates that the quality is real, not fitted to the examples you optimised against." },
      { type: "technical", prompt: "If recall@5 is below target, which levers do you pull first?", answer: "Retrieval levers: better chunking, hybrid (lexical+vector) search, query transformation/rewriting, and reranking — these raise the chance the relevant chunk is in the top k. Grounding-prompt changes won't fix a recall gap." },
      { type: "scenario", prompt: "Faithfulness is at target but recall is below it. What's your build priority?", answer: "Recall — the relevant chunks often aren't retrieved, so even a faithful generator can't answer correctly. Prioritise retrieval improvements; faithfulness is already fine and isn't the bottleneck." },
    ],
    deliverable: { type: "feature", title: "Knowledge assistant core (build I)", description: "Ingestion, retrieval (hybrid/rerank as needed), and grounded generation meeting the recall@k and faithfulness thresholds on tuned and held-out slices, with citations and honest refusals." },
    completion: ["Retrieval and faithfulness meet acceptance thresholds (incl. held-out).", "Every answer cites sources; out-of-scope is refused.", "Work is committed incrementally against criteria.", ...baseCompletion],
  }),

  day({
    day: 84,
    topic: "Milestone Build II: Isolation, Cost & Polish",
    summary: "Complete the knowledge assistant with isolation, cost control, and the full acceptance run, then self-grade.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 83 core build"],
    dependsOn: [83, 71, 77],
    objectives: [
      "Verify per-tenant isolation and access control end to end.",
      "Confirm latency/cost budgets are met.",
      "Run the full acceptance/eval suite and record results.",
      "Produce the demo and a self-graded rubric with gaps.",
    ],
    theory: [
      { kind: "concept", heading: "Correct + safe + affordable", body: "A knowledge assistant is done when it's accurate (metrics at target), honest (citations/refusals), isolated (no cross-tenant leakage), and affordable (within latency/cost budget). The final build verifies all of these together under the demo scenario, not in isolation." },
      { kind: "mistakes", heading: "Finishing mistakes", body: "Declaring done on metrics alone (ignoring isolation/cost), an un-demoed isolation check, skipping the full acceptance run, and an over-generous self-grade hiding gaps for Phase 4." },
    ],
    examples: [
      { title: "Final acceptance (excerpt)", language: "text", code: `[ ] Scorecard at target on held-out slice
[ ] Tenant A cannot retrieve/answer from tenant B's docs (demoed)
[ ] p50 latency + per-query cost within budget
[ ] Every answer cited; out-of-scope refused
[ ] Caches tenant-scoped + invalidated`, explanation: "The complete definition of done — quality, honesty, isolation, and cost verified together." },
    ],
    resources: [
      res("owaspTop10", "Final access-control pass.", "reference"),
      res("anthropic", "Final faithfulness review.", "reference"),
      res("redis", "Verify cache scoping/invalidation.", "reference"),
    ],
    exercises: [
      { title: "Pass the full acceptance suite", problem: "Verify isolation and cost, then run the entire acceptance/eval suite until all criteria pass.", requirements: ["Isolation test passes", "Cost/latency within budget", "Full suite green", "Held-out scorecard at target"], expectedOutput: "All acceptance criteria (quality, citations, refusals, isolation, cost) pass.", difficulty: "stretch", completionCriteria: ["All criteria green", "Isolation + cost verified"], hints: ["Run the whole suite, not single tasks", "Re-check cache scoping"] },
      { title: "Demo + self-grade", problem: "Deliver a demo covering a cited answer, a refusal, an isolation check, and the scorecard; self-grade with a gap list.", requirements: ["Demo of the hard paths + scorecard", "Self-scored rubric", "Prioritised gaps"], expectedOutput: "A demo artifact and an honest self-assessment feeding Phase 4.", difficulty: "medium", completionCriteria: ["Hard paths + scorecard shown", "Honest self-grade"], hints: ["Show the isolation check live", "Be candid on weak metrics"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why isn't hitting the metric thresholds alone enough to call the knowledge assistant done?", answer: "Because a knowledge assistant must also be safe and affordable: per-tenant isolation (no leakage), honest behaviour (citations/refusals), and within latency/cost budget. High metrics with a data-leak or runaway cost is not a shippable system." },
      { type: "technical", prompt: "How do you demonstrate isolation convincingly in the demo?", answer: "Show that a query from tenant A, using A's identity, cannot retrieve or answer from tenant B's documents (B's content never appears), proving the mandatory identity-derived retrieval filter works end to end." },
      { type: "scenario", prompt: "The scorecard is great but p50 latency blows the budget. What do you do before shipping?", answer: "Apply cost/latency controls (reranking to use smaller k, trimming context, caching with tenant scoping/invalidation, cheaper models where quality holds), then re-run the eval to confirm quality stayed at target while latency came within budget." },
    ],
    deliverable: { type: "feature", title: "Complete knowledge assistant (build II) + demo", description: "The knowledge assistant passing all acceptance criteria — metrics at target (held-out), citations/refusals, per-tenant isolation, and cost/latency budgets — with a demo and honest self-graded rubric." },
    completion: ["All acceptance criteria pass (quality, honesty, isolation, cost).", "Isolation and cost are verified in the demo.", "A demo and honest self-assessment with gaps are recorded.", ...baseCompletion],
  }),

  day({
    day: 85,
    topic: "RAG Across the Three Career Lenses",
    summary: "Frame the knowledge assistant for AI app, AI agent, and Shopify+AI roles and generalise the pattern.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "intermediate",
    prerequisites: ["Day 84 knowledge assistant"],
    dependsOn: [84],
    objectives: [
      "Articulate the knowledge assistant's value for each career direction.",
      "Explain your evaluation methodology credibly (what you measured and why).",
      "Identify how the RAG pattern generalises across domains.",
      "Write portfolio talking points emphasising measurable quality.",
    ],
    theory: [
      { kind: "concept", heading: "RAG as portfolio evidence", body: "A measurable RAG system is strong evidence across tracks: as an AI app it's a grounded, cited Q&A product with isolation; as agent work it's a retrieval tool in a reasoning loop; as Shopify+AI it's product-knowledge grounding. The standout differentiator is that you measured quality (retrieval + faithfulness) and improved it with evidence — many can build RAG, fewer can evaluate it." },
      { kind: "applications", heading: "Generalising RAG", body: "The ingest→chunk→embed→retrieve→ground→evaluate pattern applies to any knowledge domain (support, legal, internal docs, healthcare with appropriate controls). The reusable core is the pipeline + eval harness; the domain supplies the corpus and access rules." },
    ],
    examples: [
      { title: "Evaluation-forward talking point", language: "text", code: `"I built the RAG system eval-first: a labelled gold set, recall@k/MRR for retrieval,
and an LLM-judge for faithfulness calibrated against human labels.
That let me diagnose failures as retrieval vs generation and improve recall@5 from 0.62 to 0.86
without regressing faithfulness — and prove per-tenant isolation."`, explanation: "Leads with methodology and measured results — the credibility signal that distinguishes strong RAG work." },
    ],
    resources: [
      res("anthropic", "Reference evaluation language for articulation.", "reference"),
      res("shopifyApps", "Frame the commerce-knowledge lens.", "reference"),
      res("ragSurvey", "Cite the RAG foundation.", "reference"),
    ],
    exercises: [
      { title: "Three framings", problem: "Write a 150-word framing of the knowledge assistant for each career lens, emphasising measurable quality and isolation.", requirements: ["3 role-tailored framings", "Measurement emphasised", "Isolation/security mentioned"], expectedOutput: "Three tailored, evaluation-forward descriptions.", difficulty: "medium", completionCriteria: ["Role fit", "Measurement emphasised"], hints: ["App: product/UX; Agent: retrieval tool; Shopify: product knowledge", "Lead with evidence"] },
      { title: "Generalise + methodology write-up", problem: "Describe applying your RAG pattern to a different domain and write up your evaluation methodology as reusable.", requirements: ["A new domain mapping", "Reusable core vs domain layer", "Methodology write-up"], expectedOutput: "A generalisation plus a reusable evaluation methodology doc.", difficulty: "medium", completionCriteria: ["Reusable core identified", "Methodology clear"], hints: ["Corpus + access rules are domain-specific", "Pipeline + eval harness are reusable"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What makes RAG work stand out in a portfolio?", answer: "Demonstrated evaluation and improvement: a labelled gold set, retrieval and faithfulness metrics, calibrated judging, and evidence of diagnosing and fixing failures with no regressions — plus isolation. Building RAG is common; measuring and improving it credibly is the differentiator." },
      { type: "technical", prompt: "What is the reusable core of your RAG system versus the domain-specific part?", answer: "Reusable: the ingest→chunk→embed→retrieve→ground pipeline, the eval harness (gold set, retrieval + faithfulness metrics), and isolation/caching mechanisms. Domain-specific: the corpus content and the access-control rules for it." },
      { type: "scenario", prompt: "An interviewer asks 'how do you know your RAG is good?'. Give a strong answer.", answer: "Describe the eval-first methodology: a labelled gold set, recall@k/MRR for retrieval and an LLM judge (calibrated to humans) for faithfulness, run reproducibly; then cite a concrete improvement (e.g. recall@5 0.62→0.86 with faithfulness held) and the isolation proof — measured quality, not impressions." },
    ],
    deliverable: { type: "documentation", title: "Portfolio framing + evaluation methodology", description: "Three role-tailored, evaluation-forward framings of the knowledge assistant, a generalisation to another domain, and a reusable evaluation methodology write-up." },
    completion: ["The assistant is framed for all three career lenses.", "Evaluation methodology is articulated credibly.", "The reusable RAG core vs domain layer is identified.", ...baseCompletion],
  }),

  day({
    day: 86,
    topic: "Production RAG Concerns: Freshness, Updates & Monitoring",
    summary: "Keep a RAG system correct over time as documents change and usage grows.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 66 ingestion", "Day 77 caching"],
    dependsOn: [66, 77],
    objectives: [
      "Handle document updates/deletions so the index stays fresh and correct.",
      "Monitor retrieval quality and drift in production.",
      "Detect and handle low-confidence answers at runtime.",
      "Plan re-ingestion and index maintenance.",
    ],
    theory: [
      { kind: "concept", heading: "RAG decays without maintenance", body: "Documents change, get added, and get deleted. Without update/delete handling, the index drifts from reality — serving outdated or removed content (with cached answers compounding it). Production RAG needs re-ingestion on change, deletion propagation, cache invalidation (Day 77), and monitoring of retrieval scores/answer confidence to catch drift." },
      { kind: "mistakes", heading: "Freshness mistakes", body: "Append-only ingestion (deleted docs still retrievable), no re-embedding when content changes, stale caches, and no runtime signal when retrieval confidence is low (so the system confidently answers from thin context)." },
    ],
    examples: [
      { title: "Update/delete propagation + low-confidence signal", code: `onDocChanged(doc) -> reingest(doc.id) (upsert by stable id) + invalidate tenant cache
onDocDeleted(id)  -> store.deleteByPrefix(\`\${id}:\`) + invalidate cache
// runtime: if topScore < minConfidence -> flag/escalate or refuse rather than answer thin`, explanation: "Changes propagate to the index and caches; a low top-score triggers a refusal/escalation instead of a confident-but-thin answer." },
    ],
    resources: [
      res("chroma", "Read update/delete operations.", "reference"),
      res("pgvector", "Read updating/deleting indexed vectors.", "reference"),
      res("otel", "Preview monitoring/metrics (full treatment Phase 6).", "reference"),
    ],
    exercises: [
      { title: "Update & delete handling", problem: "Implement re-ingestion on change and deletion propagation (with cache invalidation), and prove removed content is no longer retrievable.", requirements: ["Re-ingest on change (upsert)", "Delete propagation", "Cache invalidation", "Prove removed docs aren't returned"], expectedOutput: "Changed docs update in place; deleted docs vanish from retrieval and caches.", difficulty: "hard", completionCriteria: ["Deletions propagate", "No stale cache hits"], hints: ["Delete by id prefix", "Invalidate the tenant's cached answers"] },
      { title: "Low-confidence handling + monitoring", problem: "Add a runtime confidence check (top score / score gap) and log retrieval-quality metrics for monitoring.", requirements: ["Confidence signal from scores", "Refuse/escalate when low", "Log retrieval metrics per query"], expectedOutput: "Thin-context queries are handled honestly; retrieval metrics are logged for monitoring.", difficulty: "medium", completionCriteria: ["Low-confidence handled", "Metrics logged"], hints: ["Use top score or top-vs-next gap", "Reuse Day 16 structured logging"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why does a RAG index 'decay' without maintenance?", answer: "The source documents change, are added, and are deleted over time; if the index isn't updated (and caches invalidated), it drifts from current reality, serving outdated or removed content. Freshness requires re-ingestion on change and deletion propagation." },
      { type: "technical", prompt: "How can you detect a low-confidence RAG answer at runtime?", answer: "Inspect retrieval scores — a low top similarity score (or a small gap between the top and next results) signals weak/ambiguous grounding. Below a threshold, refuse or escalate rather than answering from thin context." },
      { type: "scenario", prompt: "A document was deleted from the source but the assistant still cites it. Name two causes.", answer: "The deletion wasn't propagated to the vector index (the chunks remain retrievable), and/or a cached answer referencing it wasn't invalidated. Fix: delete the doc's chunks from the index and invalidate affected caches on deletion." },
    ],
    deliverable: { type: "feature", title: "Production-grade RAG freshness & monitoring", description: "Update/delete propagation with cache invalidation (removed content proven non-retrievable), a runtime low-confidence handler, and logged retrieval-quality metrics." },
    completion: ["Changed/deleted docs update/vanish from the index and caches.", "Low-confidence answers are handled honestly at runtime.", "Retrieval-quality metrics are logged for monitoring.", ...baseCompletion],
  }),

  day({
    day: 87,
    topic: "RAG Edge Cases & Robustness",
    summary: "Handle the messy inputs and failure modes that break naive RAG in the real world.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Days 70, 73, 86"],
    dependsOn: [70, 73, 86],
    objectives: [
      "Handle multi-part questions, conflicting sources, and empty corpora.",
      "Manage very long or very short documents gracefully.",
      "Detect and handle contradictions in retrieved context.",
      "Make the system degrade gracefully under failure.",
    ],
    theory: [
      { kind: "concept", heading: "Real inputs are messy", body: "Beyond the happy path, RAG faces multi-part questions (need multiple retrievals), conflicting sources (which to trust?), empty/sparse corpora (nothing to retrieve), and extreme document sizes. Robust systems detect these — decompose multi-part questions, surface conflicts rather than silently picking one, and refuse honestly when the corpus can't support an answer." },
      { kind: "mistakes", heading: "Robustness gaps", body: "Answering a two-part question with one retrieval (half answered), silently resolving contradictions (hides uncertainty), confidently answering from an empty corpus, and crashing on an oversized document instead of handling it." },
    ],
    examples: [
      { title: "Conflict surfacing (sketch)", language: "text", code: `if (chunksDisagree(retrieved)) {
  return answerWithCaveat(retrieved,
    "Sources differ: [1] says X, [2] says Y. Here's what each states, with citations.");
}
// multi-part: decompose -> retrieve per sub-question -> synthesise`, explanation: "Surface contradictions with citations rather than silently choosing; decompose multi-part questions for complete answers." },
    ],
    resources: [
      res("anthropic", "Read handling ambiguity/conflicts in grounded answers.", "reference"),
      res("langchain", "Read multi-part/question-decomposition retrievers.", "reference"),
      res("ragSurvey", "Context on RAG limitations.", "reference"),
    ],
    exercises: [
      { title: "Robustness suite", problem: "Add handling for multi-part questions, conflicting sources, and empty/sparse retrieval, with tests for each.", requirements: ["Decompose multi-part questions", "Surface conflicts with citations", "Honest handling of empty retrieval", "Tests for each case"], expectedOutput: "The assistant handles messy inputs gracefully and honestly.", difficulty: "stretch", completionCriteria: ["Each edge case handled", "Tested"], hints: ["Split the question, retrieve per part", "Detect disagreement among top chunks"] },
      { title: "Extreme-size handling", problem: "Handle a very long document (chunk/summarise) and a very short corpus (avoid overconfident answers) gracefully.", requirements: ["Long doc handled without overflow", "Short corpus → honest limits", "No crashes"], expectedOutput: "Both extremes handled without errors or overconfidence.", difficulty: "medium", completionCriteria: ["No overflow/crash", "Honest on sparse data"], hints: ["Reuse chunking + confidence thresholds", "Thin corpus → more refusals"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What should RAG do when retrieved sources contradict each other?", answer: "Surface the conflict rather than silently pick one: present what each source says with citations and note the disagreement, so the user sees the uncertainty and can judge. Hiding contradictions misrepresents confidence." },
      { type: "technical", prompt: "How do you handle a multi-part question robustly?", answer: "Decompose it into sub-questions, retrieve for each part separately, then synthesise a combined answer covering all parts — rather than doing one retrieval that typically addresses only one part and leaves the rest unanswered." },
      { type: "scenario", prompt: "The corpus has almost no relevant content but the assistant answers confidently anyway. What robustness measures apply?", answer: "A score/confidence threshold so sparse or weak retrieval triggers an honest 'I don't have enough information' (Day 70/86) instead of a confident answer from thin context — degrade gracefully rather than fabricate." },
    ],
    deliverable: { type: "feature", title: "Robust RAG edge-case handling", description: "Handling for multi-part questions (decomposition), conflicting sources (surfaced with citations), empty/sparse corpora (honest refusal), and extreme document sizes, with tests." },
    completion: ["Multi-part questions are decomposed and fully answered.", "Contradictions are surfaced, not hidden.", "Sparse/empty retrieval yields honest refusals; extremes don't crash.", ...baseCompletion],
  }),

  day({
    day: 88,
    topic: "Knowledge Assistant Hardening & Final Evaluation",
    summary: "Final security, robustness, and evaluation pass before the Day 90 capstone.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Days 84, 86, 87"],
    dependsOn: [84, 86, 87],
    objectives: [
      "Run a combined security + robustness + evaluation pass on the assistant.",
      "Confirm isolation, freshness, edge-case handling, and metric targets together.",
      "Fix remaining gaps and re-run the full suite.",
      "Freeze a known-good baseline for the capstone.",
    ],
    theory: [
      { kind: "concept", heading: "Hardening before the capstone", body: "Before the milestone, verify everything holds together: isolation (no leakage), freshness (updates/deletes), robustness (edge cases), and the eval scorecard at target — under one combined run. Fix remaining gaps and freeze a baseline (tagged commit) so the capstone builds on a known-good state." },
      { kind: "mistakes", heading: "Pre-capstone gaps", body: "Testing each property in isolation but not together, a scorecard that passed days ago but regressed since, and no frozen baseline (so a late change breaks things with nothing to revert to)." },
    ],
    examples: [
      { title: "Combined hardening run (excerpt)", language: "text", code: `[ ] Full eval scorecard at target (held-out)
[ ] Isolation test passes; freshness (update/delete) passes
[ ] Robustness suite passes (multi-part/conflict/empty/extremes)
[ ] Low-confidence handling + monitoring active
[ ] Baseline tagged in git`, explanation: "One combined checklist verifying all properties together and freezing a known-good baseline." },
    ],
    resources: [
      res("owaspTop10", "Final security pass.", "reference"),
      res("anthropic", "Final faithfulness/robustness review.", "reference"),
      res("vitest", "Run the combined suite.", "reference"),
    ],
    exercises: [
      { title: "Combined hardening pass", problem: "Run security + robustness + eval together, fix remaining gaps, and freeze a baseline.", requirements: ["Run all suites together", "Fix gaps", "Re-run to green", "Tag a baseline commit"], expectedOutput: "All properties pass together on a frozen, known-good baseline.", difficulty: "hard", completionCriteria: ["All suites green together", "Baseline tagged"], hints: ["Run everything, not piecemeal", "git tag the baseline"] },
      { title: "Regression guard", problem: "Add a CI-style script that runs the full acceptance suite so regressions are caught.", requirements: ["One command runs all checks", "Fails on any regression", "Documented"], expectedOutput: "A single command verifies the whole assistant's acceptance.", difficulty: "medium", completionCriteria: ["One-command full check", "Fails on regression"], hints: ["Wire eval + tests into one script", "Non-zero exit on failure"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why verify isolation, freshness, robustness, and metrics together rather than separately?", answer: "Because they interact — a cache or a robustness fix can break isolation; a late tweak can regress metrics. A combined run confirms the system is correct as a whole, which is what the capstone and real users depend on, not each property in isolation." },
      { type: "technical", prompt: "What's the value of freezing a tagged baseline before the capstone?", answer: "It's a known-good state you can build on and revert to. If a capstone change breaks something, you can diff against or roll back to the baseline instead of debugging blindly — protecting the verified quality you've achieved." },
      { type: "scenario", prompt: "Your scorecard passed on Day 84 but a Day 87 robustness change may have affected it. How do you proceed?", answer: "Re-run the full eval now — don't assume earlier results hold. Verify the scorecard is still at target after the robustness changes; if it regressed, diagnose and fix before freezing the baseline for the capstone." },
    ],
    deliverable: { type: "tests", title: "Hardened knowledge assistant + frozen baseline", description: "A combined security/robustness/eval pass with all suites green together, remaining gaps fixed, a one-command acceptance check, and a tagged known-good baseline." },
    completion: ["All properties (isolation, freshness, robustness, metrics) pass together.", "A one-command acceptance check exists.", "A known-good baseline is tagged in git.", ...baseCompletion],
  }),

  day({
    day: 89,
    topic: "Milestone Assembly & Demo Preparation",
    summary: "Assemble the final knowledge assistant, documentation, and demo against the Day 90 rubric.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["Day 88 hardening"],
    dependsOn: [88],
    objectives: [
      "Assemble the assistant, README, and architecture doc to the rubric.",
      "Prepare a demo covering grounding, citations, isolation, refusals, and the scorecard.",
      "Dry-run the demo and the full acceptance suite.",
      "Finalise the measurable-evaluation evidence for the milestone.",
    ],
    theory: [
      { kind: "concept", heading: "Assembly and evidence", body: "The milestone is judged on a working, measured, documented system. Today you assemble the pieces: the running assistant, a README with architecture and security/eval rationale, and the evaluation evidence (scorecard, methodology, improvement log). A dry run catches gaps before the real demo." },
      { kind: "applications", heading: "Evidence is the differentiator", body: "The Day 90 rubric requires measurable retrieval evaluation — so the evaluation evidence (gold set, metrics, before/after improvements, calibration) is central, not an afterthought. Present it clearly; it's what makes the milestone credible." },
    ],
    examples: [
      { title: "README section outline", language: "text", code: `## Architecture (diagram): ingest -> retrieve(hybrid+rerank) -> ground -> answer
## Security: identity-derived tenant isolation; document-injection handling; PII policy
## Evaluation: gold set, recall@k/MRR, faithfulness (calibrated judge); baseline -> improved
## Running & demo: setup, seed corpus, demo script`, explanation: "The README foregrounds architecture, security, and (crucially) the measurable evaluation evidence." },
    ],
    resources: [
      res("anthropic", "Reference presenting evaluation evidence.", "reference"),
      res("langchain", "Reference eval reporting.", "reference"),
      res("twelveFactor", "Reference clean config/run docs.", "reference"),
    ],
    exercises: [
      { title: "Assemble + document", problem: "Finalise the assistant, write the README/architecture doc, and compile the evaluation evidence.", requirements: ["Running assistant to the rubric", "README: architecture + security + eval", "Evaluation evidence compiled", "Setup/run instructions"], expectedOutput: "A documented, runnable assistant with clear evaluation evidence.", difficulty: "hard", completionCriteria: ["README complete", "Eval evidence clear"], hints: ["Lead the README with the diagram", "Include the improvement log"] },
      { title: "Demo dry run", problem: "Dry-run the demo and the full acceptance suite; fix anything that surfaces.", requirements: ["Full demo rehearsal", "Run acceptance suite", "Fix gaps"], expectedOutput: "A smooth demo and a green acceptance suite ahead of Day 90.", difficulty: "medium", completionCriteria: ["Demo rehearsed", "Suite green"], hints: ["Time the demo", "Show the isolation check + scorecard"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is the evaluation evidence central to this milestone's documentation?", answer: "The rubric explicitly requires measurable retrieval evaluation, so the gold set, metrics, calibration, and before/after improvements are the proof that the system is good — not just that it runs. Presenting them clearly is what makes the milestone credible." },
      { type: "technical", prompt: "What should the README's evaluation section contain?", answer: "The gold set and its scope, the retrieval metrics (recall@k/MRR) and generation metrics (faithfulness/relevance with a calibrated judge), baseline-vs-improved results with the changes made, and how to reproduce the eval run." },
      { type: "scenario", prompt: "During the dry run, the isolation demo accidentally shows another tenant's content. What do you do before Day 90?", answer: "Stop and fix it immediately — it's a critical isolation failure. Trace the retrieval path to ensure the identity-derived tenant filter is always applied, re-run the isolation test and full suite to green, then re-rehearse the demo." },
    ],
    deliverable: { type: "documentation", title: "Milestone assembly, README & demo", description: "The assembled knowledge assistant with a README/architecture doc, compiled evaluation evidence, a rehearsed demo, and a green acceptance suite — ready for Day 90." },
    completion: ["The assistant, README, and eval evidence are complete.", "The demo is rehearsed and the acceptance suite is green.", "Any isolation/quality issues found in dry run are fixed.", ...baseCompletion],
  }),

  day({
    day: 90,
    topic: "MILESTONE: AI Knowledge Assistant with RAG & Measurable Retrieval Evaluation",
    summary: "Deliver and demonstrate a grounded, cited, isolated knowledge assistant with a measured eval scorecard — the Phase 3 capstone.",
    tracks: [T.app, T.agent, T.shopify],
    difficulty: "advanced",
    prerequisites: ["All of Phase 3"],
    dependsOn: [83, 84, 88],
    objectives: [
      "Deliver the knowledge assistant meeting the Day 90 rubric end to end.",
      "Demonstrate grounding, citations, honest refusals, and per-tenant isolation.",
      "Present measurable retrieval + generation evaluation at target, with an improvement story.",
      "Document architecture and decisions; self-assess against the rubric.",
    ],
    theory: [
      { kind: "concept", heading: "What the capstone proves", body: "Day 90 delivers a RAG knowledge assistant that retrieves relevant, access-controlled context, generates faithful cited answers (and honestly declines when it can't), stays fresh and robust, and — crucially — is backed by a measurable evaluation (recall@k, MRR, faithfulness) at target, with a documented improvement from baseline. It builds on the Phase 2 assistant by grounding answers in retrieved knowledge." },
      { kind: "architecture", heading: "Reference architecture", body: "Authenticated request → identity-derived tenant filter → retrieval (hybrid + rerank, query transform) → grounded generation with citations/refusals → cached, monitored, fresh index. An eval harness (gold set + metrics + calibrated judge) validates quality. README foregrounds the evaluation evidence." },
      { kind: "applications", heading: "Toward Phase 4", body: "Phase 4 deepens agent architecture (memory, MCP, multi-step workflows with approval), using both the Phase 2 agent and this RAG tool. The knowledge assistant is a key capability the agent platform will orchestrate." },
    ],
    examples: [
      { title: "Capstone acceptance (excerpt)", language: "text", code: `GIVEN a seeded, multi-tenant corpus
WHEN users ask in- and out-of-scope questions
THEN answers are grounded and cited, out-of-scope is honestly refused,
tenant A never sees tenant B's content, the index reflects updates/deletes,
AND the eval scorecard (recall@k, MRR, faithfulness) meets target with a baseline->improved story.`, explanation: "The full rubric as verifiable behaviour plus measurable evaluation — the definition of done." },
    ],
    resources: [
      res("ragSurvey", "Final reference on the RAG foundation.", "reference"),
      res("anthropic", "Final faithfulness/grounding review.", "reference"),
      res("owaspTop10", "Final isolation/security pass.", "reference"),
    ],
    exercises: [
      { title: "Ship the capstone", problem: "Deliver and verify the knowledge assistant against the Day 90 rubric and acceptance criteria.", requirements: ["Grounded cited answers + honest refusals", "Per-tenant isolation", "Freshness + robustness", "Eval scorecard at target with improvement story", "README + architecture doc"], expectedOutput: "A running, documented, measured knowledge assistant meeting the rubric.", difficulty: "stretch", completionCriteria: ["All rubric sections met", "Scorecard at target", "Isolation proven"], hints: ["Run the one-command acceptance check", "Lead the demo with the eval evidence"] },
      { title: "Demo + self-grade", problem: "Demonstrate the hard paths and the scorecard, then self-grade with a prioritised gap list for Phase 4.", requirements: ["Demo: cited answer, refusal, isolation, freshness, scorecard", "Self-scored rubric", "Prioritised gaps"], expectedOutput: "A demo artifact and an honest self-assessment feeding Phase 4.", difficulty: "medium", completionCriteria: ["Hard paths + scorecard demoed", "Honest self-grade"], hints: ["Show the baseline->improved metrics", "Be candid on weak areas"] },
    ],
    questions: [
      { type: "conceptual", prompt: "How does the Phase 3 capstone build on the Phase 2 assistant?", answer: "It grounds answers in retrieved knowledge: the Phase 2 agent could act via tools but answered from parametric knowledge; now it retrieves access-controlled, cited context and answers faithfully (or declines), with measured quality — making it trustworthy for knowledge tasks." },
      { type: "technical", prompt: "What measurable evidence must accompany this milestone, specifically?", answer: "A reproducible evaluation: retrieval metrics (recall@k, MRR) and generation metrics (faithfulness/relevance via a calibrated judge) on a labelled gold set, meeting defined targets, plus a documented baseline-to-improved story — the rubric's required measurable retrieval evaluation." },
      { type: "scenario", prompt: "A reviewer asks how you guarantee the assistant won't leak one customer's documents to another. Summarise.", answer: "Retrieval is the trust boundary: every query applies a mandatory access filter derived from the authenticated identity (never client-supplied), with no unfiltered retrieval path, caches tenant-scoped, and an isolation test proving tenant A can never retrieve tenant B's chunks." },
    ],
    deliverable: { type: "milestone", title: "AI Knowledge Assistant with RAG (Phase 3 capstone)", description: "A complete, demonstrated, measured RAG knowledge assistant — grounded cited answers, honest refusals, per-tenant isolation, freshness/robustness, and an eval scorecard at target with an improvement story — documented and self-assessed against the rubric." },
    completion: ["The assistant meets the Day 90 rubric end-to-end.", "Grounding, citations, refusals, and isolation are demonstrated.", "A measurable eval scorecard at target with an improvement story is presented.", "A README/architecture doc and honest self-assessment exist.", ...baseCompletion],
  }),
];
