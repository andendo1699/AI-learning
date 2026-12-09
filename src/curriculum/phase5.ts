import type { DaySpec } from "./types.js";
import { res } from "./resources.js";
import { day, baseCompletion, T } from "./authoring.js";

// Phase 5 — Days 121–150: Shopify App Development, Shopify APIs, AI Integration.
export const phase5Days: DaySpec[] = [
  day({
    day: 121,
    topic: "Shopify App Architecture Deep Dive",
    summary: "Understand how embedded Shopify apps are structured, hosted, and loaded in the admin.",
    tracks: [T.shopify, T.app],
    difficulty: "intermediate",
    prerequisites: ["Day 27 Shopify orientation", "Day 13 OAuth"],
    dependsOn: [27, 13],
    objectives: [
      "Describe how an embedded app loads inside the Shopify admin (App Bridge, iframe).",
      "Explain the roles of the app backend, admin UI, and Shopify.",
      "Map the app's responsibilities: auth, API calls, webhooks, UI.",
      "Set up the app project structure for Phase 5.",
    ],
    theory: [
      { kind: "architecture", heading: "Embedded app anatomy", body: "A typical Shopify app is a web app embedded in the merchant's admin via an iframe, using App Bridge to communicate with the admin frame (navigation, session tokens, UI). The backend handles OAuth install, stores the access token, calls Shopify's Admin API on the merchant's behalf, and processes webhooks. The admin UI (often Polaris) is where merchants configure your app." },
      { kind: "concept", heading: "Responsibilities", body: "Your app owns: the OAuth install/auth flow (Day 122), secure token storage per shop, Admin/Storefront API calls, webhook subscription and verification, and the embedded UI. Shopify owns the admin shell, the APIs, and the merchant's data. Clear separation keeps the app maintainable and secure." },
    ],
    examples: [
      { title: "App responsibilities (sketch)", language: "text", code: `backend:  OAuth install -> store shop access token -> call Admin API -> handle webhooks
admin UI: embedded (App Bridge + Polaris) -> merchant configures the app
Shopify:  admin shell, Admin/Storefront APIs, merchant data, webhook delivery`, explanation: "The app bridges merchant UI and Shopify's APIs; Shopify hosts the admin and owns the data." },
    ],
    resources: [
      res("shopifyApps", "Read app architecture and embedded app concepts."),
      res("shopifyPolaris", "Skim Polaris / App Home for the admin UI.", "reference"),
      res("shopifyCli", "Reference the app project structure.", "reference"),
    ],
    exercises: [
      { title: "Map the architecture", problem: "Diagram your Shopify app's components (backend, embedded UI, Shopify) and their interactions.", requirements: ["All three parts", "Interactions (OAuth, API, webhooks, UI)", "Where the token lives"], expectedOutput: "A labelled architecture diagram of the app.", difficulty: "medium", completionCriteria: ["Interactions correct", "Token storage identified"], hints: ["App Bridge links admin UI ↔ backend", "Token stored per shop on the backend"] },
      { title: "Set up the app project", problem: "Scaffold/organise the app project (from Day 27) with clear backend/UI separation ready for Phase 5.", requirements: ["Backend + embedded UI structure", "Config for Shopify keys/scopes", "Runs on the dev store"], expectedOutput: "An organised app project running on your dev store.", difficulty: "medium", completionCriteria: ["Clean structure", "Runs embedded"], hints: ["Reuse the CLI scaffold", "Keep secrets in env (Day 15)"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What is the role of App Bridge in an embedded Shopify app?", answer: "It connects your app's embedded (iframe) UI with the Shopify admin frame — handling navigation, obtaining session tokens for authenticated requests, and surfacing UI elements — so your app integrates smoothly inside the admin rather than acting as a standalone site." },
      { type: "technical", prompt: "Where is a shop's Admin API access token stored and used?", answer: "On your app's backend, per shop (associated with the shop domain), obtained during OAuth install. The backend uses it to call the Admin API on that merchant's behalf; it must never be exposed to the browser/client." },
      { type: "scenario", prompt: "A merchant installs your app and it needs to read their products. Which component does what?", answer: "The backend completes OAuth to get the shop's access token, then calls the Admin API with it to read products; the embedded UI (via App Bridge) displays results; Shopify authenticates the install and serves the API. The token stays on the backend." },
    ],
    deliverable: { type: "documentation", title: "Shopify app architecture + project", description: "An architecture diagram of the embedded app's components/interactions and an organised, running app project with clean backend/UI separation." },
    completion: ["You can explain the embedded app architecture and App Bridge.", "Token storage/use is correctly placed on the backend.", "The app project is organised and runs embedded.", ...baseCompletion],
  }),

  day({
    day: 122,
    topic: "Shopify OAuth & Session Tokens in Depth",
    summary: "Implement and understand the Shopify install flow and per-request session token auth.",
    tracks: [T.shopify, T.app],
    difficulty: "advanced",
    prerequisites: ["Day 121 app architecture", "Day 13 OAuth"],
    dependsOn: [121, 13],
    objectives: [
      "Implement/verify the OAuth install flow to obtain and store a shop access token.",
      "Use session tokens (App Bridge) to authenticate embedded requests.",
      "Distinguish the install access token from per-request session tokens.",
      "Handle scope changes and re-authorization.",
    ],
    theory: [
      { kind: "concept", heading: "Two kinds of tokens", body: "Shopify apps use two tokens: the Admin API access token, obtained once at OAuth install and stored per shop, used by the backend to call the Admin API; and session tokens (short-lived JWTs from App Bridge) that the embedded frontend sends with each request so your backend can verify the request comes from an authenticated admin session. Confusing them is a common bug." },
      { kind: "concept", heading: "Install flow and scopes", body: "The install flow is the OAuth authorization code grant (Day 13): redirect to Shopify with requested scopes → merchant consents → receive a code → exchange (server-side) for the access token → store it. If you later need new scopes, the merchant must re-authorize. Request only the scopes you need (least privilege)." },
    ],
    examples: [
      { title: "Install token vs session token", language: "text", code: `install (once): OAuth code -> exchange -> Admin API access token (store per shop, backend)
each request (embedded): App Bridge session token (JWT) -> backend verifies it
=> session token authenticates the request; access token authorizes Admin API calls`, explanation: "Access token = call the Admin API; session token = verify the embedded request is from a valid admin session." },
    ],
    resources: [
      res("shopifyAuth", "Read the OAuth install and session token flows."),
      res("oauthRfc", "Reference the authorization code grant.", "spec"),
      res("shopifyApps", "Read scopes and re-authorization.", "reference"),
    ],
    exercises: [
      { title: "Install flow + token storage", problem: "Implement/verify the OAuth install so your app obtains and securely stores a shop's Admin API access token.", requirements: ["Authorization redirect with scopes", "Server-side code exchange", "Store token per shop securely", "Least-privilege scopes"], expectedOutput: "Installing on the dev store stores a usable Admin API token.", difficulty: "hard", completionCriteria: ["Token obtained + stored securely", "Minimal scopes"], hints: ["The CLI template may scaffold much of this", "Secret handling from Day 15"] },
      { title: "Verify session tokens", problem: "Verify App Bridge session tokens on embedded backend requests and reject invalid ones.", requirements: ["Verify the session token JWT", "Reject missing/invalid with 401", "Tie the request to the shop"], expectedOutput: "Embedded requests are authenticated via session tokens; invalid ones are rejected.", difficulty: "medium", completionCriteria: ["Session tokens verified", "Invalid rejected"], hints: ["Reuse JWT verification intuition from Day 11", "Session tokens are short-lived"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What's the difference between the Admin API access token and a session token?", answer: "The access token is obtained once at OAuth install, stored per shop on the backend, and used to authorize Admin API calls. Session tokens are short-lived JWTs issued by App Bridge and sent with each embedded request so the backend can verify it comes from an authenticated admin session. One authorizes API calls; the other authenticates requests." },
      { type: "technical", prompt: "What happens if your app needs a new scope after install?", answer: "The merchant must re-authorize: you redirect them through OAuth again requesting the updated scopes and consent, since the original access token only carries the scopes granted at install. You should still request only the scopes you actually need." },
      { type: "scenario", prompt: "Your embedded app's requests work in dev but the backend trusts them without verifying session tokens. Why is that unsafe?", answer: "Without verifying the session token, the backend can't be sure a request actually comes from an authenticated admin session — it could be forged. Verifying the session token on each embedded request authenticates it, closing that hole." },
    ],
    deliverable: { type: "feature", title: "Shopify auth: install + session tokens", description: "A working OAuth install storing a per-shop Admin API token with least-privilege scopes, and session-token verification on embedded backend requests." },
    completion: ["OAuth install obtains and securely stores a per-shop access token.", "Embedded requests are authenticated via verified session tokens.", "You can explain access vs session tokens and scope changes.", ...baseCompletion],
  }),

  day({
    day: 123,
    topic: "Admin GraphQL API Fundamentals",
    summary: "Query and mutate Shopify data with the Admin GraphQL API, including pagination.",
    tracks: [T.shopify, T.app],
    difficulty: "intermediate",
    prerequisites: ["Day 122 auth", "GraphQL basics"],
    dependsOn: [122],
    objectives: [
      "Write Admin GraphQL queries and mutations with variables.",
      "Paginate connections with cursors (edges/nodes, pageInfo).",
      "Handle GraphQL errors and userErrors in mutations.",
      "Use the GraphiQL explorer to develop queries.",
    ],
    theory: [
      { kind: "concept", heading: "GraphQL on Shopify", body: "Shopify's primary API is the Admin GraphQL API: you request exactly the fields you need in a single query, and mutations change data. Lists are connections paginated by cursors (edges/nodes + pageInfo.hasNextPage/endCursor) — the pattern you learned on Day 17. Mutations return userErrors (business validation failures) separate from transport errors; you must check both." },
      { kind: "mistakes", heading: "GraphQL mistakes", body: "Ignoring userErrors (treating a mutation as succeeded when it returned a validation error), over-fetching fields (cost — Day 129), not paginating (missing data beyond the first page), and building queries by string concatenation instead of variables." },
    ],
    examples: [
      { title: "Query + mutation with userErrors", language: "graphql", code: `query Products($cursor: String) {
  products(first: 50, after: $cursor) {
    edges { node { id title } }
    pageInfo { hasNextPage endCursor }
  }
}
mutation UpdateTitle($id: ID!, $title: String!) {
  productUpdate(input: { id: $id, title: $title }) {
    product { id title }
    userErrors { field message }   # must check these
  }
}`, explanation: "Cursor pagination via pageInfo; mutations return userErrors you must inspect to know if the change really succeeded." },
    ],
    resources: [
      res("shopifyAdmin", "Read the Admin GraphQL API reference and GraphiQL explorer."),
      res("graphql", "Read queries, mutations, variables, pagination.", "reference"),
      res("rest", "Relate connections to cursor pagination (Day 17).", "reference"),
    ],
    exercises: [
      { title: "Query + paginate products", problem: "Query products via the Admin GraphQL API and paginate through all pages with cursors.", requirements: ["Query with variables", "Paginate via pageInfo/endCursor", "Request only needed fields", "Run against the dev store"], expectedOutput: "You retrieve all products across pages, not just the first.", difficulty: "medium", completionCriteria: ["Pagination correct", "Minimal fields"], hints: ["Loop while hasNextPage", "Pass endCursor as after"] },
      { title: "Mutation with userErrors", problem: "Perform a mutation (e.g. update a product title) and correctly handle userErrors.", requirements: ["A mutation with variables", "Check userErrors", "Distinguish transport vs user errors", "Confirm the change"], expectedOutput: "Successful mutations confirm the change; validation failures surface via userErrors.", difficulty: "medium", completionCriteria: ["userErrors handled", "Change confirmed"], hints: ["userErrors ≠ GraphQL errors", "A 200 can still contain userErrors"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why must you check userErrors on a Shopify mutation even when the request succeeds at the transport level?", answer: "A mutation can return HTTP 200 / no GraphQL transport error yet still fail business validation, reported in userErrors (e.g. invalid value, constraint). Ignoring userErrors means treating a failed change as successful, corrupting your view of the data." },
      { type: "technical", prompt: "How do you retrieve all items in a Shopify connection, not just the first page?", answer: "Paginate with cursors: request `first: N` plus pageInfo { hasNextPage endCursor }, then repeat passing `after: endCursor` while hasNextPage is true — the same cursor pagination pattern from Day 17." },
      { type: "scenario", prompt: "Your product sync only ever sees the first 50 products. What's wrong?", answer: "You're not paginating — you fetch the first connection page and stop. Loop using pageInfo.hasNextPage and pass endCursor as `after` to fetch subsequent pages until there are none." },
    ],
    deliverable: { type: "feature", title: "Admin GraphQL query + mutation", description: "A paginated products query (minimal fields) and a mutation that correctly handles userErrors, run against the dev store." },
    completion: ["You query and paginate connections with cursors.", "Mutations check userErrors correctly.", "Queries request only needed fields.", ...baseCompletion],
  }),

  day({
    day: 124,
    topic: "Products, Variants & Inventory via the Admin API",
    summary: "Read and manage the catalog — products, variants, options, and inventory.",
    tracks: [T.shopify, T.app],
    difficulty: "intermediate",
    prerequisites: ["Day 123 GraphQL"],
    dependsOn: [123],
    objectives: [
      "Model Shopify's product/variant/option/inventory structure.",
      "Query product details including variants, prices, and inventory levels.",
      "Create/update products and variants safely.",
      "Understand inventory as separate from products (locations/levels).",
    ],
    theory: [
      { kind: "concept", heading: "Product data model", body: "A Shopify product has options (e.g. size, color) and variants (specific combinations with their own SKU, price, inventory). Inventory is tracked separately as inventory levels per location for an inventory item linked to a variant. Understanding this structure is essential before building AI features over the catalog — e.g. 'is the medium blue in stock?' touches variants and inventory levels." },
      { kind: "mistakes", heading: "Catalog mistakes", body: "Treating a product as a single item (ignoring variants), assuming inventory lives on the product (it's per variant/location), and mutating the catalog without checking userErrors or the structure (breaking variant/option relationships)." },
    ],
    examples: [
      { title: "Product with variants + inventory (query sketch)", language: "graphql", code: `query { product(id: $id) {
  title options { name values }
  variants(first: 50) { edges { node {
    id sku price
    inventoryItem { inventoryLevels(first: 5) { edges { node { quantities(names:["available"]){ quantity } } } } }
  } } }
}}`, explanation: "Variants carry SKU/price; availability comes from inventory levels per location — not a single product-level field." },
    ],
    resources: [
      res("shopifyAdmin", "Read the Product, ProductVariant, and InventoryLevel objects."),
      res("shopify", "Read the products/inventory guides.", "reference"),
      res("shopifyFunctions", "Preview where custom pricing/discount logic lives.", "reference"),
    ],
    exercises: [
      { title: "Query catalog structure", problem: "Query a product's options, variants (SKU/price), and inventory availability from the dev store.", requirements: ["Options + variants", "Per-variant price/SKU", "Inventory availability", "Handle multiple variants"], expectedOutput: "A structured view of a product with variant-level price and availability.", difficulty: "medium", completionCriteria: ["Variants + inventory retrieved", "Structure understood"], hints: ["Inventory is per variant/location", "Seed a product with variants"] },
      { title: "Create/update a product", problem: "Create or update a product with variants via mutation, handling userErrors.", requirements: ["Create or update a product + variants", "Check userErrors", "Confirm the result", "Respect the data model"], expectedOutput: "A product with correct variants is created/updated without breaking structure.", difficulty: "hard", completionCriteria: ["Variants correct", "userErrors handled"], hints: ["Mind option/variant relationships", "Confirm via a follow-up query"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Where does a product's stock availability actually live in Shopify's model?", answer: "Not on the product itself — in inventory levels per location for the inventory item linked to each variant. A product's availability is the aggregate across its variants' inventory levels, which is why 'in stock?' is a variant/location-level question." },
      { type: "technical", prompt: "Why must AI catalog features understand variants, not just products?", answer: "Because price, SKU, and inventory are per variant (size/color combos), not per product. A question like 'is the medium in blue available and what's its price?' can only be answered correctly by resolving to the specific variant and its inventory level." },
      { type: "scenario", prompt: "Your assistant reports a product as 'in stock' but the size the user wants is sold out. What did it get wrong?", answer: "It checked product/aggregate availability instead of the specific variant's inventory level. Availability must be resolved at the variant (and location) level for the exact option the user asked about." },
    ],
    deliverable: { type: "feature", title: "Catalog read/write over the Admin API", description: "Queries resolving product options/variants/inventory availability and a create/update mutation that respects the data model and handles userErrors." },
    completion: ["You can query variant-level price and inventory availability.", "A product create/update respects variants and handles userErrors.", "You understand inventory as per variant/location.", ...baseCompletion],
  }),

  day({
    day: 125,
    topic: "Orders, Customers & Fulfillment via the Admin API",
    summary: "Read and act on orders and customers — the data an AI commerce assistant operates on.",
    tracks: [T.shopify, T.app],
    difficulty: "intermediate",
    prerequisites: ["Day 123 GraphQL"],
    dependsOn: [123],
    objectives: [
      "Query orders, line items, financial/fulfillment status, and customers.",
      "Understand draft orders vs orders and when each is used.",
      "Perform safe order-related actions (e.g. create a draft order).",
      "Respect customer data sensitivity (PII).",
    ],
    theory: [
      { kind: "concept", heading: "Orders and customers", body: "Orders carry line items, totals, financial status (paid/pending/refunded) and fulfillment status (fulfilled/unfulfilled). Customers have contact info (PII) and order history. Draft orders are a safe way for an app to compose an order (e.g. an AI-assisted cart) before it becomes a real order — useful for AI that proposes purchases without immediately charging." },
      { kind: "mistakes", heading: "Order/customer mistakes", body: "Mutating real orders when a draft order is appropriate, exposing customer PII unnecessarily (into prompts/logs), misreading financial vs fulfillment status, and taking irreversible order actions without guardrails/approval (Days 139–140)." },
    ],
    examples: [
      { title: "Order + customer query (sketch)", language: "graphql", code: `query { order(id: $id) {
  name displayFinancialStatus displayFulfillmentStatus
  totalPriceSet { shopMoney { amount currencyCode } }
  lineItems(first: 20) { edges { node { title quantity } } }
  customer { id firstName }   # treat PII carefully
}}`, explanation: "Financial and fulfillment status are distinct; customer PII must be handled minimally and carefully." },
    ],
    resources: [
      res("shopifyAdmin", "Read Order, DraftOrder, Customer objects and statuses."),
      res("shopify", "Read orders/fulfillment guides.", "reference"),
      res("owaspCheat", "PII handling for customer data.", "reference"),
    ],
    exercises: [
      { title: "Query orders + status", problem: "Query a customer's orders with financial/fulfillment status and line items from the dev store.", requirements: ["Orders with statuses", "Line items", "Customer linkage", "Minimal PII"], expectedOutput: "A structured order view distinguishing financial vs fulfillment status.", difficulty: "medium", completionCriteria: ["Statuses distinguished", "Minimal PII"], hints: ["Seed some orders", "Don't pull more customer fields than needed"] },
      { title: "Create a draft order", problem: "Create a draft order (e.g. an AI-proposed cart) via mutation, handling userErrors.", requirements: ["Create a draft order with line items", "Check userErrors", "Confirm the draft", "No real charge"], expectedOutput: "A draft order is created safely without charging the customer.", difficulty: "hard", completionCriteria: ["Draft created", "No irreversible action", "userErrors handled"], hints: ["Draft orders are safe to compose", "Completion/charging is a separate, gated step"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why are draft orders well-suited to AI-assisted purchasing?", answer: "A draft order lets the app compose a proposed order (line items, totals) without immediately charging the customer or creating a committed order, so an AI assistant can propose a purchase for review/approval before it becomes real — a safe, reversible intermediate step." },
      { type: "technical", prompt: "What's the difference between financial status and fulfillment status on an order?", answer: "Financial status describes payment (e.g. pending, paid, refunded); fulfillment status describes shipping/delivery (e.g. unfulfilled, fulfilled). They're independent — an order can be paid but unfulfilled — so an assistant must report the right one for the question asked." },
      { type: "scenario", prompt: "Your assistant needs to show order data in prompts/logs. What PII precaution applies?", answer: "Include only the minimal customer fields needed and redact/omit sensitive PII from prompts and logs (Day 16/28). Customer data is sensitive, so avoid pulling or persisting more than the task requires." },
    ],
    deliverable: { type: "feature", title: "Orders/customers read + draft order", description: "Queries over orders (financial/fulfillment status, line items, minimal customer data) and a draft-order creation mutation that avoids irreversible actions and handles userErrors." },
    completion: ["You query orders with correct status distinctions and minimal PII.", "A draft order is created safely (no charge).", "You handle userErrors and treat PII carefully.", ...baseCompletion],
  }),

  day({
    day: 126,
    topic: "Webhooks: Subscribing, Verifying & Processing",
    summary: "React to store events reliably with verified, idempotent webhook handling.",
    tracks: [T.shopify, T.app],
    difficulty: "advanced",
    prerequisites: ["Day 122 auth", "Day 14 security"],
    dependsOn: [122, 14],
    objectives: [
      "Subscribe to relevant webhook topics (orders, products, app/uninstalled).",
      "Verify webhook authenticity via HMAC.",
      "Process webhooks idempotently and quickly (ack then work).",
      "Handle the mandatory app/uninstalled and compliance webhooks.",
    ],
    theory: [
      { kind: "concept", heading: "Webhooks for event-driven apps", body: "Webhooks let Shopify notify your app of events (order created, product updated, app uninstalled) instead of polling. Your endpoint must verify the HMAC signature (the payload is untrusted until verified), respond quickly (ack within the timeout, do heavy work async), and process idempotently (webhooks can be delivered more than once). Some webhooks (app/uninstalled, GDPR/compliance) are mandatory." },
      { kind: "mistakes", heading: "Webhook mistakes", body: "Not verifying HMAC (accepting forged events), doing slow work before responding (timeouts → retries → duplicates), non-idempotent processing (duplicate deliveries double-act), and ignoring the mandatory uninstall/compliance webhooks." },
    ],
    examples: [
      { title: "Verify HMAC then ack-and-queue", code: `app.post("/webhooks", express.raw({ type: "application/json" }), (req, res) => {
  const ok = verifyHmac(req.body, req.get("X-Shopify-Hmac-Sha256"), env.SHOPIFY_SECRET);
  if (!ok) return res.status(401).end();                 // reject forged payloads
  res.status(200).end();                                  // ack fast
  enqueue(req.get("X-Shopify-Topic"), JSON.parse(req.body), req.get("X-Shopify-Webhook-Id")); // idempotent async work
});`, explanation: "Verify authenticity first, acknowledge quickly, then process asynchronously and idempotently (dedupe by webhook id)." },
    ],
    resources: [
      res("shopifyWebhooks", "Read subscribing, HMAC verification, and mandatory webhooks."),
      res("owaspCheat", "HMAC/signature verification guidance.", "reference"),
      res("rest", "Idempotent processing of duplicate deliveries.", "reference"),
    ],
    exercises: [
      { title: "Verified, idempotent webhook", problem: "Subscribe to orders/create and app/uninstalled, verify HMAC, ack fast, and process idempotently.", requirements: ["Subscribe to topics", "HMAC verification (reject forged)", "Fast ack + async processing", "Dedupe by webhook id"], expectedOutput: "Valid webhooks are processed once; forged ones are rejected; duplicates don't double-act.", difficulty: "hard", completionCriteria: ["HMAC verified", "Idempotent processing"], hints: ["Use the raw body for HMAC", "Dedupe on X-Shopify-Webhook-Id"] },
      { title: "Handle app/uninstalled + compliance", problem: "Handle the app/uninstalled webhook (clean up the shop's data/token) and acknowledge the mandatory compliance webhooks.", requirements: ["app/uninstalled cleanup", "Acknowledge compliance webhooks", "Secure + verified"], expectedOutput: "Uninstall cleans up shop data; compliance webhooks are handled.", difficulty: "medium", completionCriteria: ["Uninstall handled", "Compliance acknowledged"], hints: ["Remove the stored token on uninstall", "Compliance webhooks are required for the App Store"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why verify a webhook's HMAC before processing it?", answer: "The webhook endpoint is public, so anyone could POST a forged payload. The HMAC signature (computed with your shared secret) proves the request genuinely came from Shopify and wasn't tampered with; you must reject requests that fail verification before acting on them." },
      { type: "technical", prompt: "Why ack a webhook quickly and process asynchronously, and why idempotently?", answer: "Shopify expects a fast response; slow handlers time out and Shopify retries, causing duplicate deliveries. Acking fast then queuing the work avoids timeouts, and idempotent processing (dedupe by webhook id) ensures duplicate deliveries don't double-apply effects." },
      { type: "scenario", prompt: "You process orders/create synchronously with heavy work and now see duplicate records. Why?", answer: "The slow synchronous processing exceeds the ack timeout, so Shopify retries, delivering the webhook again; non-idempotent processing then creates duplicates. Fix: ack fast, process async, and dedupe by the webhook id." },
    ],
    deliverable: { type: "feature", title: "Reliable Shopify webhooks", description: "HMAC-verified, fast-acking, idempotent webhook processing for orders/create and app/uninstalled (with cleanup), plus handling of mandatory compliance webhooks." },
    completion: ["Webhooks are HMAC-verified; forged ones rejected.", "Processing is fast-ack + async and idempotent (deduped).", "app/uninstalled and compliance webhooks are handled.", ...baseCompletion],
  }),

  day({
    day: 127,
    topic: "Custom Data: Metafields & Metaobjects",
    summary: "Extend Shopify's data model with metafields and metaobjects your AI can read.",
    tracks: [T.shopify, T.app],
    difficulty: "intermediate",
    prerequisites: ["Day 124 products"],
    dependsOn: [124],
    objectives: [
      "Explain metafields (custom fields on resources) and metaobjects (custom data types).",
      "Read and write metafields via the Admin API.",
      "Use custom data to enrich AI grounding (specs, care instructions).",
      "Apply appropriate types and namespaces.",
    ],
    theory: [
      { kind: "concept", heading: "Custom data on Shopify", body: "Metafields attach typed custom fields to resources (a product's 'material', 'care_instructions'); metaobjects define entirely custom structured data types (e.g. a 'size_guide'). They let merchants/apps store structured info beyond Shopify's built-in fields — ideal for grounding AI answers (specs, policies) in real, structured product data rather than free text." },
      { kind: "mistakes", heading: "Custom-data mistakes", body: "Using the wrong metafield type (breaks validation/consumers), poor namespacing (collisions), stuffing structured data as unstructured strings, and not exposing metafields where the storefront/app needs them." },
    ],
    examples: [
      { title: "Read a product metafield (sketch)", language: "graphql", code: `query { product(id: $id) {
  title
  metafield(namespace: "specs", key: "material") { value type }
}}
# write via metafieldsSet mutation with { namespace, key, type, value, ownerId }`, explanation: "Typed, namespaced custom fields store structured product info (e.g. material) your AI can ground answers on." },
    ],
    resources: [
      res("shopify", "Read Custom Data: metafields and metaobjects."),
      res("shopifyAdmin", "Read metafield/metaobject queries and mutations.", "reference"),
      res("shopifyFunctions", "Note where metafields feed custom logic.", "reference"),
    ],
    exercises: [
      { title: "Read/write metafields", problem: "Add structured custom data (e.g. material, care instructions) to products via metafields and read it back.", requirements: ["Define namespace/key/type", "Write via metafieldsSet", "Read it back", "Correct types"], expectedOutput: "Products carry typed custom data you can read for AI grounding.", difficulty: "medium", completionCriteria: ["Metafields written + read", "Types correct"], hints: ["Namespace to avoid collisions", "Pick types matching the data"] },
      { title: "Metaobject for a size guide", problem: "Define a metaobject type (e.g. size_guide) and create an entry, then query it.", requirements: ["Define the metaobject type", "Create an entry", "Query it", "Relate it to products if useful"], expectedOutput: "A custom structured data type exists and is queryable.", difficulty: "hard", completionCriteria: ["Metaobject defined + queried", "Structure sensible"], hints: ["Metaobjects are reusable custom types", "Link from products via a metafield if needed"] },
    ],
    questions: [
      { type: "conceptual", prompt: "How do metafields/metaobjects help AI grounding on a Shopify store?", answer: "They store structured, typed custom data (materials, care instructions, size guides) beyond Shopify's built-in fields, giving your AI real, structured facts to ground answers on (and cite) — far better than inferring specs or using free text." },
      { type: "technical", prompt: "What's the difference between a metafield and a metaobject?", answer: "A metafield is a typed custom field attached to an existing resource (e.g. a product's 'material'). A metaobject is a standalone custom structured data type you define (e.g. a 'size_guide' with its own fields), reusable and linkable from resources." },
      { type: "scenario", prompt: "Merchants want the assistant to answer 'what's this made of?' reliably. How do metafields enable that?", answer: "Store the material as a typed metafield on each product; the assistant reads that metafield and grounds its answer in the real value (with a citation), instead of guessing — turning a hallucination-prone question into a data lookup." },
    ],
    deliverable: { type: "feature", title: "Custom data for AI grounding", description: "Typed, namespaced product metafields (e.g. material/care) read/written via the Admin API and a custom metaobject type, ready to ground AI answers." },
    completion: ["Metafields are written and read with correct types.", "A metaobject type is defined and queried.", "Custom data is structured for AI grounding.", ...baseCompletion],
  }),

  day({
    day: 128,
    topic: "GraphQL Cost, Rate Limits & Bulk Operations",
    summary: "Work within Shopify's query-cost rate limits and use bulk operations for large data.",
    tracks: [T.shopify, T.app],
    difficulty: "advanced",
    prerequisites: ["Day 123 GraphQL", "Day 24 retries"],
    dependsOn: [123, 24],
    objectives: [
      "Explain Shopify's calculated query cost and the leaky-bucket rate limit.",
      "Read throttle status and back off correctly.",
      "Reduce query cost (fewer fields, smaller pages).",
      "Use bulk operations for large exports/imports.",
    ],
    theory: [
      { kind: "concept", heading: "Calculated cost rate limiting", body: "The Admin GraphQL API rate-limits by calculated query cost (each field/connection has a cost) against a leaky-bucket that refills over time, not by simple request count. Responses include the cost and remaining budget (throttleStatus). You stay within limits by requesting fewer fields/smaller pages and backing off when the available budget is low — a more nuanced version of Day 24's rate-limit handling." },
      { kind: "concept", heading: "Bulk operations", body: "For large datasets (all products/orders), paginating live queries is slow and costly. Bulk operations run a query asynchronously server-side and give you a downloadable result file (JSONL). Use them for big exports/imports/syncs instead of hammering the live API." },
    ],
    examples: [
      { title: "Read throttle status + back off", language: "graphql", code: `# every response includes:
extensions { cost { requestedQueryCost actualQueryCost
  throttleStatus { maximumAvailable currentlyAvailable restoreRate } } }
# if currentlyAvailable is low -> wait (restoreRate refills the bucket) before the next call`, explanation: "Use the returned cost/throttle status to pace requests against the leaky bucket, rather than retrying blindly." },
    ],
    resources: [
      res("shopifyAdmin", "Read rate limits, query cost, and bulk operations."),
      res("shopify", "Read the bulk operations guide.", "reference"),
      res("statusCodes", "Relate to 429/throttling (Day 24).", "reference"),
    ],
    exercises: [
      { title: "Cost-aware querying", problem: "Read throttleStatus from responses and pace your paginated queries to stay within the limit.", requirements: ["Read cost/throttle extensions", "Back off when budget is low", "Reduce query cost", "No throttling errors"], expectedOutput: "A large paginated sync completes without hitting throttle errors.", difficulty: "hard", completionCriteria: ["Paces by throttle status", "Minimal cost"], hints: ["Wait based on restoreRate", "Request fewer fields/smaller pages"] },
      { title: "Bulk operation", problem: "Run a bulk operation to export all products and process the JSONL result.", requirements: ["Start a bulkOperationRunQuery", "Poll for completion", "Download + parse JSONL", "Compare to live pagination"], expectedOutput: "All products exported via a bulk operation and parsed.", difficulty: "hard", completionCriteria: ["Bulk op completes", "JSONL parsed"], hints: ["Bulk ops are async — poll status", "JSONL = one JSON object per line"] },
    ],
    questions: [
      { type: "conceptual", prompt: "How does Shopify's GraphQL rate limiting differ from simple request-count limiting?", answer: "It's based on calculated query cost against a leaky-bucket budget that refills over time: expensive queries (many fields/connections) consume more budget. So the limit depends on what you ask for, not just how often — you pace by the returned cost/throttle status, and cheaper queries let you do more." },
      { type: "technical", prompt: "When should you use a bulk operation instead of paginated live queries?", answer: "For large datasets (e.g. all products/orders) where live pagination is slow and cost-intensive. A bulk operation runs the query asynchronously server-side and returns a downloadable JSONL file, avoiding repeated rate-limited live calls." },
      { type: "scenario", prompt: "Your nightly full-catalog sync keeps hitting throttle errors. What two changes help most?", answer: "Switch the full export to a bulk operation (async, not rate-limited per field), and/or make live queries cost-aware — reduce requested fields/page size and pace by throttleStatus (waiting per restoreRate) instead of retrying into the limit." },
    ],
    deliverable: { type: "feature", title: "Rate-limit-aware Shopify access + bulk op", description: "Cost-aware paginated querying that paces by throttleStatus without throttle errors, and a bulk operation exporting all products with JSONL processing." },
    completion: ["Queries pace by calculated cost/throttle status.", "A bulk operation exports a large dataset to JSONL.", "You can explain cost-based rate limiting.", ...baseCompletion],
  }),

  day({
    day: 129,
    topic: "Connecting the AI Backend to Shopify",
    summary: "Wire your authenticated AI backend to call real Shopify APIs on the merchant's behalf.",
    tracks: [T.shopify, T.agent, T.app],
    difficulty: "advanced",
    prerequisites: ["Days 122, 123, 128"],
    dependsOn: [122, 123, 128],
    objectives: [
      "Create a Shopify API client that uses the stored shop token and respects rate limits.",
      "Scope all Shopify calls to the authenticated shop.",
      "Add resilience (retries, throttle backoff) to Shopify calls.",
      "Prepare the client to back your agent's commerce tools.",
    ],
    theory: [
      { kind: "architecture", heading: "A resilient, shop-scoped Shopify client", body: "Build a Shopify client that, given a shop, uses that shop's stored access token to call the Admin API with retries and throttle-aware backoff (Day 128). Every call is scoped to the authenticated shop — never cross-shop. This client is the foundation the agent's commerce tools will call, replacing the Phase 2 mock backend behind the same tool interfaces." },
      { kind: "mistakes", heading: "Integration mistakes", body: "Using one shop's token for another (cross-shop leakage), no throttle handling (rate-limit errors), returning raw GraphQL payloads to the model (bloat — shape them), and putting the token/secret in the client or prompt." },
    ],
    examples: [
      { title: "Shop-scoped client (sketch)", code: `async function shopifyQuery(shop: string, query: string, variables: object) {
  const token = await getShopToken(shop);                 // per-shop token, backend only
  return withThrottleBackoff(() => fetch(adminUrl(shop), {
    method: "POST",
    headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  }));
}`, explanation: "Per-shop token, throttle-aware retries, and strict shop scoping — the base for Shopify-backed tools." },
    ],
    resources: [
      res("shopifyAdmin", "Reference authenticated Admin API requests.", "reference"),
      res("shopifyApps", "Reference per-shop token usage.", "reference"),
      res("node", "Reference fetch + retry integration.", "reference"),
    ],
    exercises: [
      { title: "Build the Shopify client", problem: "Implement a shop-scoped Shopify Admin client with retries and throttle backoff.", requirements: ["Per-shop token lookup", "Throttle-aware backoff", "Strict shop scoping", "Response shaping helper"], expectedOutput: "A reusable client that calls the Admin API resiliently for a given shop.", difficulty: "hard", completionCriteria: ["Shop-scoped", "Throttle-handled"], hints: ["Reuse Day 24/128 backoff", "Never accept a shop from untrusted input without auth"] },
      { title: "Isolation + resilience test", problem: "Prove the client can't use one shop's token for another and that it backs off under throttling.", requirements: ["Cross-shop misuse blocked", "Backoff under simulated throttle", "Tests"], expectedOutput: "Tests confirm shop isolation and throttle resilience.", difficulty: "medium", completionCriteria: ["Isolation enforced", "Backoff verified"], hints: ["Derive shop from the authenticated session", "Simulate low throttle budget"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why must every Shopify API call be scoped to the authenticated shop?", answer: "Because each shop's access token authorizes access to that shop's data only; using it for or mixing it with another shop would be a cross-tenant data leak. The shop must be derived from the authenticated session, and the matching stored token used, for every call." },
      { type: "technical", prompt: "What resilience must a Shopify client add beyond a plain fetch?", answer: "Throttle-aware backoff based on the calculated-cost rate limit (Day 128) and retries for transient errors (Day 24), plus response shaping to avoid returning bloated payloads — so calls survive rate limits and feed the model clean data." },
      { type: "scenario", prompt: "How does this client set up swapping your Phase 2 mock commerce tools for real ones?", answer: "The agent's commerce tools keep the same interfaces (Day 48) but call this shop-scoped Shopify client in their run() instead of the mock backend — so the agent, registry, and prompts stay the same while the data becomes real Shopify data." },
    ],
    deliverable: { type: "feature", title: "Resilient shop-scoped Shopify client", description: "A Shopify Admin client that uses the per-shop token with throttle-aware backoff and retries, strictly shop-scoped, with response shaping and isolation/resilience tests." },
    completion: ["The client calls the Admin API resiliently, scoped per shop.", "Cross-shop token misuse is impossible (tested).", "It's ready to back the agent's commerce tools.", ...baseCompletion],
  }),

  day({
    day: 130,
    topic: "Shopify-Backed Commerce Tools",
    summary: "Replace the Phase 2 mock commerce tools with real Shopify-backed implementations.",
    tracks: [T.shopify, T.agent, T.app],
    difficulty: "advanced",
    prerequisites: ["Day 129 client", "Day 48 commerce tools"],
    dependsOn: [129, 48],
    objectives: [
      "Reimplement search_products/get_product/get_order against the Admin API.",
      "Keep tool interfaces stable so the agent is unchanged.",
      "Shape Shopify responses to compact, cited, model-friendly data.",
      "Preserve authorization and guardrails with real data.",
    ],
    theory: [
      { kind: "concept", heading: "Same interface, real backend", body: "Because you designed commerce tools around domain intent (Day 48), swapping their implementation to call the Shopify client leaves the agent, registry, and prompts unchanged — the payoff of stable interfaces. The work is mapping Shopify's data (variants, inventory, order statuses) into the compact shapes your tools already return, preserving authorization and guardrails." },
      { kind: "mistakes", heading: "Swap mistakes", body: "Changing tool interfaces (forcing agent/prompt changes), returning raw Shopify payloads (bloat/leak), losing variant/inventory nuance (Day 124) in the mapping, and dropping guardrails/authorization when moving to real data." },
    ],
    examples: [
      { title: "Shopify-backed tool (sketch)", code: `const searchProducts: Tool<{ query: string; maxResults?: number }> = {
  name: "search_products", description: "Search the store catalog.",  // unchanged interface
  input: SearchInput,
  async run({ query, maxResults = 5 }, ctx) {
    const data = await shopifyQuery(ctx.shop, PRODUCT_SEARCH, { query, first: maxResults });
    return shapeProducts(data); // map Shopify -> compact {id,title,price,available}
  },
};`, explanation: "The interface is identical to the mock tool; only run() now queries Shopify and shapes the response." },
    ],
    resources: [
      res("shopifyAdmin", "Reference product/order queries for the tools.", "reference"),
      res("anthropicTools", "Reference stable tool interfaces.", "reference"),
      res("zod", "Reuse for response shaping.", "reference"),
    ],
    exercises: [
      { title: "Swap to Shopify-backed reads", problem: "Reimplement your read tools (search/get product, get order) against Shopify without changing their interfaces.", requirements: ["Same tool interfaces", "Query Shopify via the client", "Shape to compact data", "Preserve authorization"], expectedOutput: "The agent answers over real Shopify data with no agent/prompt changes.", difficulty: "hard", completionCriteria: ["Interfaces unchanged", "Real data returned + shaped"], hints: ["Map variants/inventory carefully", "Reuse Phase 2 tool shapes"] },
      { title: "Prove no agent changes needed", problem: "Run your existing agent eval against the Shopify-backed tools and confirm it works unchanged.", requirements: ["Run the agent/eval unchanged", "Confirm correct answers on real data", "Note any mapping gaps"], expectedOutput: "The unchanged agent works over real Shopify data.", difficulty: "medium", completionCriteria: ["Agent unchanged", "Correct on real data"], hints: ["Seed the dev store to match eval tasks", "Fix mapping, not the agent"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why could you swap to Shopify-backed tools without changing the agent?", answer: "Because the tools were designed around domain intent with stable interfaces (Day 48); only run()'s implementation changed to call Shopify. The registry, agent loop, and prompts depend on the interface, not the backend, so they're unaffected — the payoff of good interface design." },
      { type: "technical", prompt: "What's the main implementation work in the swap?", answer: "Mapping Shopify's richer data model (variants, per-location inventory, order statuses) into the compact, model-friendly shapes your tools already return — while preserving authorization/guardrails and avoiding returning raw, bloated payloads." },
      { type: "scenario", prompt: "After the swap, the assistant's availability answers are wrong. Where's the likely bug?", answer: "In the response mapping — likely reading product-level rather than variant/location-level inventory (Day 124). The tool interface is fine; fix the Shopify→compact-shape mapping to resolve availability at the correct level." },
    ],
    deliverable: { type: "feature", title: "Shopify-backed commerce tools", description: "Read tools reimplemented against the Admin API behind unchanged interfaces, returning compact shaped data with preserved authorization, verified by running the existing agent/eval unchanged." },
    completion: ["Read tools query real Shopify data behind unchanged interfaces.", "Responses are shaped compactly; authorization preserved.", "The existing agent works unchanged over real data.", ...baseCompletion],
  }),

  day({
    day: 131,
    topic: "AI Product Discovery over the Real Catalog",
    summary: "Build AI-powered product search and recommendations over real Shopify products.",
    tracks: [T.shopify, T.agent, T.app],
    difficulty: "advanced",
    prerequisites: ["Day 130 Shopify tools", "Day 72 hybrid search"],
    dependsOn: [130, 72],
    objectives: [
      "Combine Shopify search with semantic/hybrid retrieval for better discovery.",
      "Recommend products using catalog data and (optionally) embeddings.",
      "Respect availability, variants, and merchant intent.",
      "Keep discovery fast and cost-aware over a real catalog.",
    ],
    theory: [
      { kind: "concept", heading: "AI discovery over commerce data", body: "Shopify's search handles exact/structured queries; adding semantic/hybrid retrieval (Phase 3) over product titles/descriptions/metafields improves natural-language discovery ('a warm waterproof jacket for hiking'). Recommendations can use catalog attributes and embeddings. Discovery must respect real availability (variants/inventory) and stay cost-aware over potentially large catalogs (bulk sync embeddings, Day 128)." },
      { kind: "mistakes", heading: "Discovery mistakes", body: "Recommending out-of-stock variants, ignoring metafields that describe products, re-embedding the whole catalog on every query (cost), and purely semantic search that misses exact SKU/term matches (use hybrid)." },
    ],
    examples: [
      { title: "Hybrid discovery (sketch)", language: "text", code: `ingest: embed product title+description+key metafields (bulk sync, re-embed on change)
query:  hybrid(Shopify keyword search, vector search) -> fuse -> filter by availability
recommend: similar products by embedding + in-stock + merchant rules`, explanation: "Hybrid retrieval over enriched product data, filtered by real availability, gives strong natural-language discovery." },
    ],
    resources: [
      res("shopifyAdmin", "Reference product search/queries.", "reference"),
      res("pinecone", "Reference hybrid search/recommendations.", "reference"),
      res("shopifyStorefront", "Preview storefront discovery surfaces.", "reference"),
    ],
    exercises: [
      { title: "Hybrid product discovery", problem: "Build discovery combining Shopify search with semantic retrieval over enriched product data, filtered by availability.", requirements: ["Embed products (incl. metafields)", "Hybrid retrieval", "Filter by real availability", "Natural-language queries work"], expectedOutput: "Natural-language product discovery returns relevant, in-stock products.", difficulty: "stretch", completionCriteria: ["Hybrid discovery works", "Availability respected"], hints: ["Bulk-sync embeddings (Day 128)", "Re-embed on product change (Day 86)"] },
      { title: "Recommendations", problem: "Add 'similar products' recommendations using embeddings plus availability/merchant rules.", requirements: ["Similarity-based recs", "In-stock filter", "Optional merchant rules", "Avoid recommending OOS"], expectedOutput: "Relevant, available product recommendations.", difficulty: "medium", completionCriteria: ["Relevant recs", "No OOS recommended"], hints: ["Nearest neighbours by embedding", "Always check availability"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why combine Shopify's search with semantic retrieval for discovery?", answer: "Shopify search handles exact/structured queries but struggles with natural-language, paraphrased intent; semantic/hybrid retrieval over enriched product data matches meaning ('warm waterproof hiking jacket'), so combining them covers both exact terms and natural phrasing — the Day 72 hybrid win applied to commerce." },
      { type: "technical", prompt: "How do you keep catalog embeddings fresh and cost-aware over a large store?", answer: "Bulk-sync embeddings initially (bulk operations, Day 128) rather than per-query, and re-embed only products that change (change-driven ingestion, Day 86) with cache invalidation — avoiding re-embedding the whole catalog repeatedly." },
      { type: "scenario", prompt: "Your discovery recommends a great jacket that's actually out of stock in every size. What's missing?", answer: "An availability filter resolving variant/location inventory: recommendations must exclude products with no in-stock variants. Discovery should filter by real availability (Day 124) before returning results." },
    ],
    deliverable: { type: "feature", title: "AI product discovery over Shopify", description: "Hybrid (Shopify + semantic) product discovery over enriched, freshly-synced product data with availability filtering, plus similarity-based recommendations that never surface out-of-stock items." },
    completion: ["Natural-language discovery returns relevant, in-stock products.", "Catalog embeddings are bulk-synced and kept fresh.", "Recommendations respect real availability.", ...baseCompletion],
  }),

  day({
    day: 132,
    topic: "AI Order Assistance over Real Orders",
    summary: "Let customers/merchants ask about real orders — status, tracking, history — safely.",
    tracks: [T.shopify, T.agent, T.app],
    difficulty: "advanced",
    prerequisites: ["Day 130 Shopify tools", "Day 125 orders"],
    dependsOn: [130, 125],
    objectives: [
      "Answer order questions (status, items, totals) grounded in real order data.",
      "Enforce that users only access their own orders (or merchant scope).",
      "Distinguish financial vs fulfillment status in answers.",
      "Handle not-found and ambiguous order references.",
    ],
    theory: [
      { kind: "concept", heading: "Order assistance", body: "An order assistant answers 'where's my order?', 'what did I buy?', 'has it shipped?' grounded in real Admin API data, reporting the correct financial vs fulfillment status. Authorization is critical: a customer-facing assistant must only reveal the authenticated customer's orders; a merchant-facing one is scoped to the shop. Order references are often ambiguous ('my last order') and must be resolved carefully." },
      { kind: "mistakes", heading: "Order-assistant mistakes", body: "Revealing another customer's orders (authorization failure), confusing financial and fulfillment status, exposing excess PII, and confidently guessing when an order can't be found or the reference is ambiguous." },
    ],
    examples: [
      { title: "Scoped order lookup (sketch)", language: "text", code: `get_order(ref) -> resolve to the authenticated user's order (or merchant scope)
  -> if not found/ambiguous: ask to clarify, don't guess
report: fulfillment status ("shipped on X") vs financial status ("paid") correctly
reveal only necessary fields`, explanation: "Scope to the user, resolve references carefully, report the right status, and minimise exposed data." },
    ],
    resources: [
      res("shopifyAdmin", "Reference order/fulfillment queries.", "reference"),
      res("owaspCheat", "Authorization + PII for order data.", "reference"),
      res("anthropicTools", "Reference grounding answers in tool data.", "reference"),
    ],
    exercises: [
      { title: "Grounded order answers", problem: "Build order assistance that answers status/items/totals from real data, scoped to the authenticated user.", requirements: ["Grounded in Admin API data", "User/merchant scoping", "Correct status distinctions", "Minimal PII"], expectedOutput: "Users get accurate, scoped answers about their own orders.", difficulty: "hard", completionCriteria: ["Grounded + scoped", "Status correct"], hints: ["Resolve 'my last order' to the user's", "Report fulfillment vs financial correctly"] },
      { title: "Not-found & isolation tests", problem: "Prove the assistant refuses to reveal others' orders and handles not-found/ambiguous references gracefully.", requirements: ["Cross-user access blocked", "Graceful not-found/ambiguous handling", "Tests"], expectedOutput: "Isolation holds; missing/ambiguous orders are handled honestly.", difficulty: "medium", completionCriteria: ["Isolation verified", "No confident guessing"], hints: ["Scope queries by authenticated identity", "Ask to clarify ambiguous refs"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is authorization especially critical for an order assistant?", answer: "Orders contain sensitive personal and purchase data; a customer-facing assistant must reveal only the authenticated customer's orders (and a merchant-facing one only the shop's). Without strict scoping, it could leak one customer's orders to another — a serious privacy breach." },
      { type: "technical", prompt: "How should the assistant answer 'has my order shipped?' vs 'has it been paid?'", answer: "By reading the correct field: fulfillment status for shipping ('has it shipped?') and financial status for payment ('has it been paid?'). They're independent, so the assistant must map the question to the right status rather than conflating them." },
      { type: "scenario", prompt: "A user says 'cancel my last order' but has several recent orders. What should the assistant do?", answer: "Resolve the ambiguity by asking which order (or presenting the candidates), rather than guessing and acting on the wrong one — and any cancellation is a gated action (Days 139–140), not something to do confidently from an ambiguous reference." },
    ],
    deliverable: { type: "feature", title: "AI order assistance over Shopify", description: "Order assistance grounded in real Admin API data, strictly scoped to the authenticated user/merchant, reporting correct status, minimising PII, and handling not-found/ambiguous references — with isolation tests." },
    completion: ["Order answers are grounded, scoped, and status-correct.", "Cross-user order access is blocked (tested).", "Not-found/ambiguous references are handled honestly.", ...baseCompletion],
  }),

  day({
    day: 133,
    topic: "Grounding AI with Real Product Data via RAG",
    summary: "Use metafields and descriptions to ground product/policy answers with citations.",
    tracks: [T.shopify, T.agent, T.app],
    difficulty: "advanced",
    prerequisites: ["Day 127 metafields", "Day 80 grounded commerce"],
    dependsOn: [127, 80],
    objectives: [
      "Ingest real product descriptions, metafields, and store policies into the knowledge base.",
      "Ground product/policy answers in real Shopify data with citations.",
      "Keep the knowledge base fresh as products/policies change.",
      "Scope knowledge per shop.",
    ],
    theory: [
      { kind: "concept", heading: "Grounding on real store data", body: "Replace the Phase 3 mock corpus with real Shopify data: product descriptions, metafields (specs, care, materials — Day 127), and store policies. The assistant grounds answers ('is this machine-washable?') in this data with citations, refusing when it's absent. Keep it fresh via change webhooks (Day 126) and bulk sync (Day 128), scoped per shop." },
      { kind: "mistakes", heading: "Grounding mistakes", body: "Stale knowledge (not re-ingesting on product/policy changes), ungrounded spec claims (hallucination), cross-shop knowledge leakage, and ignoring structured metafields in favour of free-text descriptions." },
    ],
    examples: [
      { title: "Shop-scoped product knowledge (sketch)", language: "text", code: `ingest per shop: product descriptions + metafields + policies -> chunk -> embed -> store (tenant=shop)
on product/policy change (webhook): re-ingest that item + invalidate cache
answer: retrieve (shop-scoped) -> ground + cite -> refuse if absent`, explanation: "Real store data, per-shop, kept fresh by webhooks, grounds cited answers — the Phase 3 pipeline over Shopify." },
    ],
    resources: [
      res("shopifyAdmin", "Reference pulling descriptions/metafields.", "reference"),
      res("shopifyWebhooks", "Reference change webhooks for freshness.", "reference"),
      res("ragSurvey", "Reference grounding fundamentals.", "reference"),
    ],
    exercises: [
      { title: "Ingest real store data", problem: "Ingest real products/metafields/policies per shop into the knowledge base and ground answers with citations.", requirements: ["Ingest descriptions + metafields + policies", "Per-shop scoping", "Cited grounded answers", "Honest refusal when absent"], expectedOutput: "The assistant answers product/policy questions grounded in real, cited store data.", difficulty: "hard", completionCriteria: ["Grounded + cited", "Per-shop scoped"], hints: ["Reuse the Phase 3 pipeline", "Include metafields, not just descriptions"] },
      { title: "Freshness via webhooks", problem: "Re-ingest on product/policy change webhooks and prove the knowledge stays current.", requirements: ["Re-ingest on change webhook", "Cache invalidation", "Prove updated info is reflected"], expectedOutput: "Changing a product/policy updates the grounded answers.", difficulty: "medium", completionCriteria: ["Freshness proven", "No stale answers"], hints: ["Reuse Day 86 freshness + Day 126 webhooks", "Invalidate the shop's cache"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why ground product/policy answers in real metafields rather than letting the model answer from general knowledge?", answer: "Product specs/policies are store-specific and not in the model's training; grounding in the actual metafields/descriptions (with citations) gives correct, attributable answers and lets the assistant refuse when the data is absent — eliminating hallucinated specs." },
      { type: "technical", prompt: "How do you keep the Shopify-grounded knowledge base fresh?", answer: "Subscribe to product/policy change webhooks (Day 126) to re-ingest changed items and invalidate their cached answers (Day 86), plus periodic bulk sync for full consistency — so grounded answers reflect the current store, not a stale snapshot." },
      { type: "scenario", prompt: "A merchant updates a product's care instructions but the assistant still gives the old answer. What's missing?", answer: "Change-driven re-ingestion and cache invalidation: the product-update webhook should trigger re-ingesting that product's metafields and invalidating its cached answers, so grounded responses reflect the update rather than stale data." },
    ],
    deliverable: { type: "feature", title: "Shopify-grounded product knowledge", description: "Per-shop ingestion of real product descriptions/metafields/policies with cited grounded answers, kept fresh via change webhooks and cache invalidation." },
    completion: ["Answers are grounded in real, cited store data, per shop.", "The knowledge base stays fresh via change webhooks.", "Absent data yields honest refusals.", ...baseCompletion],
  }),

  day({
    day: 134,
    topic: "Guardrails for Real Commerce Actions",
    summary: "Make AI-driven commerce actions (draft orders, discounts) safe against real store data and rules.",
    tracks: [T.shopify, T.agent, T.app],
    difficulty: "advanced",
    prerequisites: ["Day 49 guardrails", "Day 125 orders"],
    dependsOn: [49, 125],
    objectives: [
      "Enforce business guardrails against real Shopify data (stock, price, limits).",
      "Prefer safe, reversible actions (draft orders) over irreversible ones.",
      "Validate discounts/pricing server-side, never from the model.",
      "Combine guardrails with Shopify's own validation (userErrors).",
    ],
    theory: [
      { kind: "concept", heading: "Guardrails against real data", body: "With real data, guardrails (Day 49) check against live inventory/prices: reject out-of-stock orders, enforce quantity limits, source prices from the catalog, and validate discounts server-side. Prefer reversible actions — compose a draft order for review rather than charging immediately. Shopify's own userErrors are an additional validation layer you must also honour." },
      { kind: "mistakes", heading: "Real-action mistakes", body: "Trusting model-supplied prices/discounts, taking irreversible actions (charging) without approval, ignoring Shopify userErrors, and not re-checking live stock at action time (it may have changed since discovery)." },
    ],
    examples: [
      { title: "Guardrailed draft order (sketch)", code: `async function createDraft(items, ctx) {
  for (const i of items) {
    const v = await getVariant(ctx.shop, i.variantId);
    if (v.available < i.qty) return { ok: false, error: \`Only \${v.available} available\` }; // live stock
    i.price = v.price;                                       // catalog price, not model's
  }
  const res = await draftOrderCreate(ctx.shop, items);
  if (res.userErrors.length) return { ok: false, error: res.userErrors }; // honour Shopify validation
  return { ok: true, draft: res.draftOrder };                // reversible, needs approval to complete
}`, explanation: "Live stock + catalog prices + Shopify userErrors + a reversible draft order — multiple guardrail layers." },
    ],
    resources: [
      res("shopifyAdmin", "Reference draftOrderCreate and discount fields.", "reference"),
      res("shopifyFunctions", "Reference server-side discount/validation logic.", "reference"),
      res("owaspCheat", "Business-logic abuse prevention.", "reference"),
    ],
    exercises: [
      { title: "Guardrail real actions", problem: "Guardrail a draft-order action against live stock, catalog prices, quantity limits, and Shopify userErrors.", requirements: ["Live stock re-check", "Catalog prices (not model's)", "Quantity limits", "Honour userErrors", "Reversible (draft) action"], expectedOutput: "Invalid commerce actions are rejected with clear reasons; valid ones create a safe draft.", difficulty: "stretch", completionCriteria: ["Live guardrails enforced", "userErrors honoured"], hints: ["Re-check stock at action time", "Never take price from the model"] },
      { title: "Discount validation", problem: "Validate any AI-proposed discount server-side against store rules before applying it to a draft.", requirements: ["Server-side discount validation", "Reject invalid discounts", "Apply only valid ones"], expectedOutput: "Only store-valid discounts are applied; invalid ones are refused.", difficulty: "medium", completionCriteria: ["Discounts validated server-side", "Invalid refused"], hints: ["Model proposes, server decides", "Check against merchant rules"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why re-check live stock at action time even though discovery already showed it in stock?", answer: "Inventory changes between discovery and action (others buy it); acting on stale availability can oversell. Guardrails must re-check live inventory at the moment of the action against real data, not rely on earlier discovery results." },
      { type: "technical", prompt: "What two validation layers protect a real commerce action?", answer: "Your own business guardrails (live stock, quantity limits, catalog-sourced prices, discount rules) and Shopify's returned userErrors (its own business validation). You must enforce yours and honour Shopify's — treating the action as failed if either rejects it." },
      { type: "scenario", prompt: "The model proposes a 90% discount it invented. How do your guardrails respond?", answer: "Discounts are validated server-side against store rules; an invented 90% discount fails that validation and is refused (the model's proposal has no authority over pricing). Prices/discounts come from the server/catalog, not the model." },
    ],
    deliverable: { type: "feature", title: "Guardrailed real commerce actions", description: "Draft-order actions guardrailed against live stock, catalog prices, quantity limits, and server-side discount validation, honouring Shopify userErrors and preferring reversible actions." },
    completion: ["Actions are guardrailed against live Shopify data and rules.", "Prices/discounts are server-authoritative; Shopify userErrors honoured.", "Reversible actions (drafts) are preferred.", ...baseCompletion],
  }),

  day({
    day: 135,
    topic: "Human Approval for Merchant-Facing AI Actions",
    summary: "Route high-impact, merchant-facing AI actions through approval in the embedded app.",
    tracks: [T.shopify, T.agent, T.app],
    difficulty: "advanced",
    prerequisites: ["Day 44 approvals", "Day 134 guardrails"],
    dependsOn: [44, 134],
    objectives: [
      "Gate merchant-impacting actions (completing orders, refunds, price changes) behind approval.",
      "Surface pending actions in the embedded admin UI.",
      "Resume approved actions and record who approved what.",
      "Tie approval to the authenticated merchant identity.",
    ],
    theory: [
      { kind: "concept", heading: "Approval in the merchant admin", body: "High-impact actions on a real store (completing/charging an order, issuing a refund, changing prices) must be approved by the merchant, surfaced in the embedded admin UI where they review the proposed action and approve/deny. This reuses the Day 44 approval mechanism, now tied to the authenticated merchant and recorded for audit (who approved what, when)." },
      { kind: "mistakes", heading: "Approval mistakes", body: "Auto-executing irreversible merchant actions, approval only client-side (not enforced server-side), not recording the approver, and gating nothing (AI can change the store freely) or everything (unusable)." },
    ],
    examples: [
      { title: "Merchant approval flow (sketch)", language: "text", code: `AI proposes: complete draft order #123 (total $X) -> pending (persisted, server-enforced)
embedded UI: shows the proposal -> merchant approves/denies
approve: resume -> execute (guardrailed) -> record approver + timestamp (audit)
deny: inform the AI; no action taken`, explanation: "The merchant reviews and approves high-impact actions in-admin; approval is server-enforced and audited." },
    ],
    resources: [
      res("shopifyPolaris", "Reference admin UI for surfacing approvals.", "reference"),
      res("langgraph", "Reference approval pause/resume.", "reference"),
      res("owaspCheat", "Server-side enforcement + audit.", "reference"),
    ],
    exercises: [
      { title: "Merchant approval gate", problem: "Gate high-impact actions behind merchant approval surfaced in the embedded UI, server-enforced and audited.", requirements: ["Gate completing orders/refunds/price changes", "Pending shown in admin UI", "Approve/deny resumes correctly", "Record approver + timestamp"], expectedOutput: "High-impact actions require merchant approval in-admin and are audited.", difficulty: "stretch", completionCriteria: ["Server-enforced approval", "Approver recorded"], hints: ["Reuse Day 44 + Day 95 persistence", "Tie approval to the merchant identity"] },
      { title: "Approval policy", problem: "Define which merchant actions require approval by impact/reversibility and test gated vs ungated.", requirements: ["Policy by impact/reversibility", "Applied to actions", "Tests for both paths"], expectedOutput: "Low-impact actions run freely; high-impact ones require approval, per policy.", difficulty: "medium", completionCriteria: ["Policy sensible + applied", "Both paths tested"], hints: ["Reversible reads/drafts: free", "Charges/refunds/price changes: gated"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Which merchant-facing actions warrant approval and why?", answer: "Irreversible or high-impact ones — completing/charging orders, issuing refunds, changing prices — because an AI mistake or injection could cost the merchant money or damage the store. Reversible, low-impact actions (drafts, reads) generally don't need gating." },
      { type: "technical", prompt: "Why must approval be enforced server-side and tied to the merchant identity?", answer: "A client-only gate can be bypassed, and the action affects real store data, so the server must require a genuine approval from the authenticated merchant before executing — and record who approved it for audit, since it's a consequential, attributable decision." },
      { type: "scenario", prompt: "An injected product review tells the AI to issue refunds. How does merchant approval contain it?", answer: "Refunds are gated: the AI's proposed refund is surfaced to the merchant for approval and not executed without it. The injected instruction can't complete the refund because execution requires explicit, server-enforced merchant approval — and it's audited." },
    ],
    deliverable: { type: "feature", title: "Merchant approval for AI actions", description: "High-impact merchant-facing actions gated behind server-enforced approval surfaced in the embedded admin UI, resumed on approval, and audited with the approver's identity." },
    completion: ["High-impact merchant actions require in-admin approval.", "Approval is server-enforced, tied to identity, and audited.", "An impact-based approval policy is defined and applied.", ...baseCompletion],
  }),

  day({
    day: 136,
    topic: "Handling Real-World Shopify Data & Edge Cases",
    summary: "Make the assistant robust to large catalogs, messy data, and Shopify's real-world quirks.",
    tracks: [T.shopify, T.agent, T.app],
    difficulty: "advanced",
    prerequisites: ["Day 128 bulk/limits", "Day 87 RAG edge cases"],
    dependsOn: [128, 87],
    objectives: [
      "Handle large catalogs and high data volume performantly.",
      "Cope with incomplete/inconsistent product data (missing fields, odd metafields).",
      "Handle multi-currency, multiple locations, and internationalisation basics.",
      "Degrade gracefully when data is missing or the API is slow.",
    ],
    theory: [
      { kind: "concept", heading: "Real stores are messy", body: "Real catalogs are large and inconsistent: missing descriptions, sparse metafields, many variants, multiple locations, multiple currencies/markets. Robustness means performant access (bulk sync, caching, cost-awareness), tolerating missing data (don't crash or hallucinate — degrade/refuse), and handling multi-location inventory and multi-currency correctly in answers." },
      { kind: "mistakes", heading: "Real-data mistakes", body: "Assuming every product has a description/metafield, ignoring multi-location inventory or currency, loading huge catalogs synchronously, and giving confident answers on missing/ambiguous data." },
    ],
    examples: [
      { title: "Tolerating missing data (sketch)", language: "text", code: `if (!product.descriptionHtml && !product.metafields.length)
  -> answer from what's available + say what's unknown (don't invent specs)
inventory: sum/choose across locations; price: respect the market/currency context`, explanation: "Handle missing fields honestly and account for multi-location/multi-currency rather than assuming a simple single-value model." },
    ],
    resources: [
      res("shopifyAdmin", "Reference markets/locations/currency fields.", "reference"),
      res("shopify", "Read internationalisation/markets basics.", "reference"),
      res("shopifyAdmin", "Reference bulk operations for scale.", "reference"),
    ],
    exercises: [
      { title: "Robust data handling", problem: "Make the assistant handle large catalogs, missing fields, and multi-location inventory gracefully.", requirements: ["Performant large-catalog access", "Tolerate missing descriptions/metafields", "Multi-location inventory handled", "No crashes/hallucination on gaps"], expectedOutput: "The assistant stays correct and performant on a realistic, messy catalog.", difficulty: "stretch", completionCriteria: ["Missing data handled honestly", "Scale handled"], hints: ["Bulk sync + cache", "Say what's unknown rather than inventing"] },
      { title: "Multi-currency/market answers", problem: "Ensure price answers respect the relevant market/currency and locations.", requirements: ["Handle ≥2 currencies/markets", "Correct price per context", "Location-aware inventory"], expectedOutput: "Prices and availability are reported correctly per market/location.", difficulty: "medium", completionCriteria: ["Currency correct", "Location-aware"], hints: ["Don't assume a single currency", "Inventory is per location"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why must a Shopify AI assistant tolerate missing/inconsistent product data?", answer: "Real catalogs are messy — products may lack descriptions or metafields, and data is inconsistent. The assistant must answer from what's available and honestly state what's unknown (not invent specs or crash), degrading gracefully rather than assuming complete, uniform data." },
      { type: "technical", prompt: "What two real-world dimensions complicate price/availability answers?", answer: "Multiple locations (inventory is per location, so availability depends on which) and multiple currencies/markets (price depends on the market context). Answers must account for both rather than assuming a single location and currency." },
      { type: "scenario", prompt: "On a huge store the assistant becomes slow and sometimes times out. What approaches help?", answer: "Bulk-sync and cache catalog/knowledge data rather than querying live per request, make live queries cost-aware (Day 128), and add timeouts/degradation — so scale doesn't translate into slow, timing-out requests." },
    ],
    deliverable: { type: "feature", title: "Robust real-data handling", description: "The assistant handles large catalogs performantly, tolerates missing/inconsistent data honestly, and correctly accounts for multi-location inventory and multi-currency/market pricing." },
    completion: ["Large catalogs are handled performantly (bulk/cache).", "Missing/inconsistent data is handled honestly, not invented.", "Multi-location and multi-currency are handled correctly.", ...baseCompletion],
  }),

  day({
    day: 137,
    topic: "Shopify App Observability & Error Handling in Production",
    summary: "Make the live app debuggable and resilient — structured logs, Shopify-aware errors, and monitoring.",
    tracks: [T.shopify, T.app, T.agent],
    difficulty: "advanced",
    prerequisites: ["Day 16 logging", "Day 128 limits"],
    dependsOn: [16, 128],
    objectives: [
      "Add structured, shop-scoped logging and request correlation.",
      "Handle Shopify-specific errors (throttling, userErrors, auth expiry) cleanly.",
      "Monitor key signals (API errors, throttle, webhook failures).",
      "Avoid logging customer PII or tokens.",
    ],
    theory: [
      { kind: "concept", heading: "Production observability for a Shopify app", body: "A live app serving multiple shops needs shop-scoped structured logs with correlation ids (Day 16), explicit handling of Shopify's error modes (throttling → backoff, userErrors → surface, invalid/expired token → re-auth), and monitoring of signals like Admin API error rate, throttle incidence, and webhook processing failures. Never log tokens or customer PII." },
      { kind: "mistakes", heading: "Shopify ops mistakes", body: "Treating all Shopify errors the same (throttle vs userError vs auth are different), logging access tokens/PII, no per-shop correlation (can't debug a specific merchant), and no monitoring of webhook failures (silent data drift)." },
    ],
    examples: [
      { title: "Shopify error classification (sketch)", language: "text", code: `throttled        -> backoff + retry (Day 128)
userErrors       -> surface to the caller/merchant (business validation)
401/invalid token -> trigger re-auth for that shop
5xx/transient    -> retry with backoff
log: {shop, reqId, topic, outcome}  (NO token/PII)`, explanation: "Each Shopify error class has a distinct correct response; logs are shop-correlated and secret/PII-free." },
    ],
    resources: [
      res("shopifyAdmin", "Reference error/throttle responses.", "reference"),
      res("otel", "Reference monitoring signals (preview Phase 6).", "reference"),
      res("owaspCheat", "Logging without secrets/PII.", "reference"),
    ],
    exercises: [
      { title: "Shop-scoped observability", problem: "Add structured, shop-correlated logging and classify/handle Shopify error modes distinctly.", requirements: ["Structured logs with shop + reqId", "Classify throttle/userError/auth/transient", "Correct handling each", "No tokens/PII logged"], expectedOutput: "Errors are handled per class and logs are shop-correlated and secret-free.", difficulty: "hard", completionCriteria: ["Error classes handled distinctly", "No secrets/PII in logs"], hints: ["Reuse Day 16 structured logging", "Redact tokens/PII"] },
      { title: "Monitor key signals", problem: "Track Admin API error rate, throttle incidence, and webhook failures, and alert on thresholds.", requirements: ["Track the three signals", "Alert thresholds", "A simple dashboard/report"], expectedOutput: "Live signals reveal app health and alert on problems.", difficulty: "medium", completionCriteria: ["Signals tracked", "Alerts defined"], hints: ["Webhook failure = data drift risk", "Throttle spikes = cost/perf issue"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why must a Shopify app handle different Shopify error types differently?", answer: "Because each needs a distinct correct response: throttling → back off and retry; userErrors → surface the business validation failure; invalid/expired token → trigger re-auth; transient 5xx → retry. Treating them the same (e.g. blind retry of a userError) causes wrong behaviour and wasted calls." },
      { type: "technical", prompt: "What must shop-scoped logs include and exclude?", answer: "Include the shop domain and a request/correlation id (plus topic/outcome) so you can trace a specific merchant's activity. Exclude access tokens and customer PII — those must never be logged, as logs are widely accessible and retained." },
      { type: "scenario", prompt: "Webhooks silently stop processing and a merchant's data drifts out of sync. How would monitoring have caught it?", answer: "A webhook-failure/processing signal with alerting would flag the drop in successful webhook processing, surfacing the problem before the merchant notices data drift — rather than discovering it from a complaint." },
    ],
    deliverable: { type: "feature", title: "Production observability for the Shopify app", description: "Shop-scoped structured logging with correlation ids, distinct handling of Shopify error classes (throttle/userError/auth/transient), monitoring of API/throttle/webhook signals, and no logged secrets/PII." },
    completion: ["Shopify error classes are handled distinctly and correctly.", "Logs are shop-correlated and free of tokens/PII.", "Key signals (API errors, throttle, webhook failures) are monitored.", ...baseCompletion],
  }),

  day({
    day: 138,
    topic: "Testing a Shopify App",
    summary: "Test app logic and AI features by mocking the Admin API, without a live store.",
    tracks: [T.shopify, T.app, T.agent],
    difficulty: "advanced",
    prerequisites: ["Day 18 testing", "Day 46 agent testing"],
    dependsOn: [18, 46, 129],
    objectives: [
      "Mock the Shopify Admin API to test tools/flows deterministically.",
      "Test OAuth/session and webhook HMAC verification logic.",
      "Test AI commerce flows against mocked Shopify responses.",
      "Cover error modes (throttle, userErrors, not-found).",
    ],
    theory: [
      { kind: "concept", heading: "Testing without a live store", body: "You can't depend on a live dev store for automated tests (slow, stateful, rate-limited). Mock the Shopify client/Admin API to return fixed responses (including error modes), making tool and flow tests deterministic. Test auth (session token verification), webhook HMAC verification, and AI commerce flows against these mocks — reusing the Day 46 scripted-model approach for the AI side." },
      { kind: "mistakes", heading: "App-testing mistakes", body: "Testing only against a live store (flaky, slow), not testing error modes (throttle/userErrors/not-found), not testing HMAC/session verification, and mocking so much the test proves nothing." },
    ],
    examples: [
      { title: "Mock the Shopify client + scripted model", code: `const shopify = mockShopify({
  PRODUCT_SEARCH: () => ({ products: fixtureProducts }),
  DRAFT_ORDER_CREATE: () => ({ userErrors: [{ field: "qty", message: "too many" }] }), // error mode
});
// inject into the tool/agent; use a scripted model (Day 46) -> deterministic flow test`, explanation: "Mocked Shopify responses (incl. error modes) + a scripted model make commerce-flow tests deterministic." },
    ],
    resources: [
      res("vitest", "Reference mocking and dependency injection."),
      res("shopifyAdmin", "Reference response shapes to mock faithfully.", "reference"),
      res("owaspCheat", "Reference what HMAC/session tests should cover.", "reference"),
    ],
    exercises: [
      { title: "Mock Shopify + test tools", problem: "Mock the Shopify client and test your commerce tools against fixtures incl. error modes.", requirements: ["Mock Admin API responses + errors", "Test read + action tools", "Cover throttle/userErrors/not-found", "Deterministic"], expectedOutput: "Deterministic tool tests covering success and Shopify error modes.", difficulty: "hard", completionCriteria: ["Error modes tested", "No live store needed"], hints: ["Fixture realistic response shapes", "Inject the mock client"] },
      { title: "Auth + webhook tests", problem: "Test session token verification and webhook HMAC verification (valid + forged).", requirements: ["Valid/invalid session token", "Valid/forged webhook HMAC", "Assert accept/reject"], expectedOutput: "Auth and webhook verification are proven to accept valid and reject invalid.", difficulty: "medium", completionCriteria: ["Valid accepted", "Forged rejected"], hints: ["Compute a correct + wrong HMAC", "Reuse Day 11 JWT intuition for session tokens"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why mock the Shopify Admin API in automated tests instead of using a dev store?", answer: "A live dev store is slow, stateful, and rate-limited, making tests flaky and non-deterministic. Mocking the client/API returns fixed responses (including error modes) so tool and flow tests are fast, deterministic, and can exercise cases hard to reproduce live." },
      { type: "technical", prompt: "Which Shopify-specific behaviours deserve explicit tests?", answer: "Session token verification and webhook HMAC verification (valid accepted, forged rejected), and Shopify error modes — throttling, mutation userErrors, and not-found — so the app handles each correctly, not just the happy path." },
      { type: "scenario", prompt: "Your tests pass but production breaks when Shopify returns userErrors on a mutation. What testing gap caused this?", answer: "You didn't test the userErrors error mode — the mock only returned success. Add tests where the mocked mutation returns userErrors and assert the app treats it as a failure and surfaces it, covering that path before production." },
    ],
    deliverable: { type: "tests", title: "Shopify app test suite", description: "A Vitest suite mocking the Admin API to test commerce tools and AI flows (incl. throttle/userErrors/not-found) plus session-token and webhook-HMAC verification (valid and forged)." },
    completion: ["Tools/flows are tested deterministically against a mocked Admin API.", "Shopify error modes are covered.", "Session-token and webhook-HMAC verification are tested.", ...baseCompletion],
  }),

  day({
    day: 139,
    topic: "App Store Requirements, Compliance & Merchant UX",
    summary: "Understand what a Shopify app needs to meet review and onboard merchants to AI features.",
    tracks: [T.shopify, T.app],
    difficulty: "intermediate",
    prerequisites: ["Days 126, 131, 137"],
    dependsOn: [126, 135],
    objectives: [
      "Summarise key App Store review and compliance requirements.",
      "Ensure mandatory webhooks, privacy, and performance expectations are met.",
      "Design merchant onboarding/UX for AI features (expectations, controls).",
      "Communicate AI limitations and controls to merchants.",
    ],
    theory: [
      { kind: "concept", heading: "Review, compliance & trust", body: "To be listed, a Shopify app must meet review requirements: proper OAuth/auth, mandatory (incl. GDPR/compliance) webhooks, performance, security, and clear functionality/UX. For AI features specifically, merchants need onboarding that sets expectations, exposes controls (what the AI can/can't do, approval settings), and communicates limitations — building trust for software that acts on their store." },
      { kind: "mistakes", heading: "Readiness/UX mistakes", body: "Missing compliance webhooks, over-broad scopes, poor performance, and AI UX that hides what the AI will do or gives merchants no control/approval — eroding trust and failing review." },
    ],
    examples: [
      { title: "AI feature onboarding (sketch)", language: "text", code: `onboard: explain what the AI does, its limits, and that high-impact actions need approval
controls: toggle features, set approval thresholds, review AI action history (audit)
transparency: show citations/sources; let merchants correct/override`, explanation: "Trustworthy AI UX sets expectations, exposes controls/approval, and is transparent — important for review and adoption." },
    ],
    resources: [
      res("shopifyApps", "Read App Store requirements and the review checklist."),
      res("shopifyWebhooks", "Reference mandatory compliance webhooks.", "reference"),
      res("shopifyPolaris", "Reference merchant UX patterns.", "reference"),
    ],
    exercises: [
      { title: "Readiness checklist", problem: "Produce an App Store readiness checklist for your app and assess where you stand.", requirements: ["Auth/webhooks/security/performance items", "Compliance webhooks", "Self-assessment", "Gap list"], expectedOutput: "A readiness checklist with an honest self-assessment and gaps.", difficulty: "medium", completionCriteria: ["Key requirements covered", "Gaps identified"], hints: ["Compliance webhooks are mandatory", "Least-privilege scopes"] },
      { title: "AI onboarding/UX design", problem: "Design the onboarding and controls for your AI features (expectations, approval settings, transparency).", requirements: ["Onboarding explaining the AI", "Merchant controls + approval settings", "Transparency (citations/history)"], expectedOutput: "An AI-feature UX design that builds merchant trust.", difficulty: "medium", completionCriteria: ["Controls + transparency present", "Expectations set"], hints: ["Expose approval thresholds", "Show AI action history (audit)"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why does merchant UX/onboarding matter especially for AI features on a store?", answer: "Because the AI acts on the merchant's real store; merchants need to understand what it will do, its limitations, and have controls (feature toggles, approval settings, action history) to trust and safely adopt it. Opaque AI with no controls erodes trust and risks their business." },
      { type: "technical", prompt: "Name requirements an app must meet to pass Shopify App Store review.", answer: "Proper OAuth/auth and session handling, the mandatory (incl. GDPR/compliance) webhooks, security best practices, acceptable performance, least-privilege scopes, and clear, working functionality/UX. Missing compliance webhooks or over-broad scopes are common blockers." },
      { type: "scenario", prompt: "A merchant worries the AI will change prices without them knowing. How does good UX address this?", answer: "Expose controls and transparency: high-impact actions (like price changes) require merchant approval (Day 135), the UI shows a reviewable action history/audit, and onboarding sets expectations about what the AI can and can't do autonomously — so the merchant stays in control." },
    ],
    deliverable: { type: "documentation", title: "App Store readiness + AI UX design", description: "An App Store readiness checklist with a self-assessment and gap list, plus an AI-feature onboarding/UX design covering expectations, controls, approval, and transparency." },
    completion: ["A readiness checklist covers review/compliance requirements.", "An AI-feature UX design provides controls, approval, and transparency.", "You can explain why AI UX/onboarding builds merchant trust.", ...baseCompletion],
  }),

  day({
    day: 140,
    topic: "Revision & Integration: Shopify + AI",
    summary: "Consolidate Phase 5 — audit the Shopify integration's security, correctness, and readiness before the milestone.",
    tracks: [T.shopify, T.app, T.agent],
    difficulty: "intermediate",
    prerequisites: ["Days 121–139"],
    isRevisionDay: true,
    dependsOn: [135, 137, 138],
    objectives: [
      "Audit the Shopify integration for auth, shop isolation, webhook verification, and guardrails.",
      "Confirm AI features work correctly over real data with approval and grounding.",
      "Refactor for coherence and reuse across Shopify-backed tools.",
      "Document the Shopify+AI architecture.",
    ],
    theory: [
      { kind: "concept", heading: "Consolidating Shopify + AI", body: "You've connected the agent platform to real Shopify: auth, APIs, webhooks, Shopify-backed tools, grounding, guardrails, and merchant approval. Today you verify the integration holds: per-shop isolation everywhere, verified webhooks, guardrails against live data, approval on high-impact actions, grounded cited answers, and a clean codebase — readying the Day 150 milestone." },
      { kind: "mistakes", heading: "Shopify integration debt", body: "Any cross-shop leakage, unverified webhooks, guardrails checking stale data, approval gaps, or Shopify-backed tools diverging from their interfaces. These are serious with real merchant data." },
    ],
    examples: [
      { title: "Shopify+AI audit checklist (excerpt)", language: "text", code: `[ ] All Admin API calls shop-scoped (no cross-shop); session tokens verified
[ ] Webhooks HMAC-verified + idempotent; app/uninstalled + compliance handled
[ ] Guardrails check LIVE stock/prices; userErrors honoured
[ ] High-impact actions require merchant approval (audited)
[ ] Answers grounded + cited; knowledge fresh per shop
[ ] Shopify-backed tools keep stable interfaces; secrets/PII never logged`, explanation: "A checklist turning Shopify+AI consolidation into verifiable, merchant-data-safety tasks." },
    ],
    resources: [
      res("shopifyApps", "Re-check app security/requirements.", "reference"),
      res("owaspTop10", "Re-apply to the Shopify integration surface.", "reference"),
      res("shopifyWebhooks", "Re-verify webhook handling.", "reference"),
    ],
    exercises: [
      { title: "Shopify+AI audit + refactor", problem: "Run the Shopify+AI checklist, fix gaps (especially isolation/webhooks/guardrails), and refactor Shopify-backed tools for coherence.", requirements: ["Work through the checklist", "Fix isolation/webhook/guardrail gaps", "Refactor shared Shopify-tool logic", "Keep tests green"], expectedOutput: "A coherent, audited Shopify+AI integration with fixes committed.", difficulty: "hard", completionCriteria: ["No cross-shop leakage", "Webhooks verified", "Guardrails on live data"], hints: ["Probe shop isolation on every tool", "Verify guardrails re-check live stock"] },
      { title: "End-to-end verification", problem: "Run an end-to-end scenario on the dev store (discover → draft → approve) and confirm grounding, guardrails, approval, and audit all work.", requirements: ["Full scenario on the dev store", "Grounding + guardrails + approval + audit verified", "Note any gaps"], expectedOutput: "A verified end-to-end Shopify+AI flow on the dev store.", difficulty: "medium", completionCriteria: ["Flow works end-to-end", "All safety features verified"], hints: ["Use real-ish seeded data", "Check the audit trail"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is consolidation especially high-stakes for the Shopify integration?", answer: "Because it operates on real merchant data and can take real store actions; gaps (cross-shop leakage, unverified webhooks, guardrails on stale data, missing approval) have real financial/privacy consequences. Consolidating verifies these safety-critical properties before the milestone and real merchants rely on them." },
      { type: "technical", prompt: "Name three Shopify-specific properties the audit must confirm.", answer: "Every Admin API call is shop-scoped with verified session tokens (no cross-shop access); webhooks are HMAC-verified and idempotent (incl. compliance/uninstall); and guardrails check live stock/prices and honour userErrors, with high-impact actions gated behind audited merchant approval." },
      { type: "scenario", prompt: "The audit finds one tool fetches data using a shop value from the request body. Why fix it urgently?", answer: "A shop value from the request body is attacker-controllable, enabling cross-shop data access (using one merchant's session to read another's store). The shop must be derived from the authenticated session; this is a critical multi-tenant isolation flaw to fix before the milestone." },
    ],
    deliverable: { type: "documentation", title: "Phase 5 audit, refactor & Shopify+AI architecture doc", description: "A completed Shopify+AI audit with fixes (isolation, webhooks, guardrails, approval), refactored Shopify-backed tools, a verified end-to-end dev-store flow, and an architecture diagram." },
    completion: ["The Shopify+AI audit confirms isolation, webhooks, guardrails, and approval.", "An end-to-end dev-store flow is verified.", "A Shopify+AI architecture diagram/doc exists.", ...baseCompletion],
  }),

  day({
    day: 141,
    topic: "Milestone Prep: Shopify AI Assistant Scope & Criteria",
    summary: "Define the Day 150 build with testable criteria covering real Shopify API integration.",
    tracks: [T.shopify, T.app, T.agent],
    difficulty: "intermediate",
    prerequisites: ["Day 140 consolidation"],
    dependsOn: [140],
    objectives: [
      "Translate the Day 150 rubric into testable acceptance criteria.",
      "Ensure criteria require real Shopify API connectivity (not mocks).",
      "Encode criteria as acceptance tests (mocked for CI, verified live on dev store).",
      "Plan a demo on a real dev store covering discovery, grounding, action, approval.",
    ],
    theory: [
      { kind: "concept", heading: "Real-API acceptance", body: "The Day 150 milestone requires connection to real Shopify APIs. Acceptance criteria must therefore include verifying live connectivity on a dev store (auth, product/order reads, a guarded action, webhooks) alongside AI quality and safety. For CI you test against mocks; for the milestone you also verify live on the dev store. Encode both for an objective definition of done." },
      { kind: "mistakes", heading: "Scoping mistakes", body: "Criteria that a mock could satisfy (not proving real connectivity), unmeasurable AI-quality goals, missing shop-isolation/approval criteria, and a demo not run on an actual store." },
    ],
    examples: [
      { title: "Shopify acceptance criteria (excerpt)", language: "text", code: `[ ] Installs on a dev store via OAuth; session tokens verified
[ ] Reads real products/orders; discovery + grounded answers work live
[ ] A guarded action (draft order) completes only after merchant approval (live)
[ ] Webhooks verified + processed; shop isolation holds
[ ] AI quality (grounding/discovery) at target on dev-store data`, explanation: "Criteria that require genuine Shopify connectivity on a dev store, not just mocks." },
    ],
    resources: [
      res("shopifyApps", "Reference review/acceptance for real apps.", "reference"),
      res("shopifyAdmin", "Reference live API acceptance.", "reference"),
      res("vitest", "Use for mocked CI acceptance.", "reference"),
    ],
    exercises: [
      { title: "Real-API criteria", problem: "Write acceptance criteria that require real Shopify connectivity plus AI quality/safety, mapped to the rubric.", requirements: ["Live-connectivity criteria", "AI quality + safety criteria", "Shop isolation + approval criteria", "Rubric-mapped + testable"], expectedOutput: "Testable criteria requiring genuine Shopify integration.", difficulty: "medium", completionCriteria: ["Real-API criteria present", "Testable"], hints: ["A mock mustn't satisfy the connectivity criteria", "Include live dev-store verification"] },
      { title: "Criteria-as-tests + demo plan", problem: "Encode criteria as mocked CI tests plus a live dev-store verification, and plan a demo on the dev store.", requirements: ["Mocked CI tests", "Live dev-store verification steps", "Demo script on the store"], expectedOutput: "A CI acceptance suite plus a live verification + demo plan.", difficulty: "hard", completionCriteria: ["CI + live verification", "Demo on a real store"], hints: ["Mock for CI, verify live separately", "Demo the guarded action + approval"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why must some acceptance criteria require live dev-store verification, not just mocked tests?", answer: "The rubric requires connection to real Shopify APIs; mocked tests can't prove genuine OAuth, live reads, webhook delivery, or a real guarded action. Live dev-store verification confirms the integration actually works end-to-end against Shopify, which mocks can't demonstrate." },
      { type: "technical", prompt: "How do you reconcile deterministic CI with the need to verify real connectivity?", answer: "Use mocks for the deterministic CI acceptance suite (fast, reliable), and separately run a scripted live verification on the dev store (OAuth install, real reads, a guarded action, webhook processing) as part of milestone acceptance — covering both reliability and genuine integration." },
      { type: "scenario", prompt: "Your criteria could all be met with the mock backend still in place. Why is that a problem for this milestone?", answer: "The rubric specifically requires real Shopify API connectivity; criteria a mock can satisfy don't prove the integration. You must add criteria that only genuine live connectivity (OAuth, real data, webhooks, a real guarded action) can satisfy, verified on the dev store." },
    ],
    deliverable: { type: "documentation", title: "Shopify assistant scope, criteria & demo plan", description: "Acceptance criteria requiring real Shopify connectivity plus AI quality/safety, mapped to the rubric, encoded as mocked CI tests plus a live dev-store verification, with a demo plan on the store." },
    completion: ["Criteria require genuine Shopify connectivity, not just mocks.", "Criteria are encoded as mocked CI tests + live verification.", "A demo plan runs on a real dev store.", ...baseCompletion],
  }),

  day({
    day: 142,
    topic: "Milestone Build I: Live Integration & AI Features",
    summary: "Build the Shopify AI assistant's live integration and core AI features on the dev store.",
    tracks: [T.shopify, T.app, T.agent],
    difficulty: "advanced",
    prerequisites: ["Day 141 scope"],
    dependsOn: [141, 130, 133],
    objectives: [
      "Get the app installed and operating on a dev store with real reads.",
      "Make discovery and grounded answers work live against real data.",
      "Pass the connectivity and AI-quality criteria.",
      "Commit incrementally against criteria.",
    ],
    theory: [
      { kind: "concept", heading: "Build the live integration first", body: "Real connectivity is the milestone's defining, higher-risk requirement, so get the app installing on a dev store and performing real reads (products/orders) with working discovery and grounded answers first — before action/approval polish and demo prep. A live-reading, grounded assistant on a real store is most of the milestone." },
      { kind: "mistakes", heading: "Build mistakes", body: "Leaving real connectivity until the end, letting Shopify-backed tools drift from their interfaces, and ungrounded answers on real data." },
    ],
    examples: [
      { title: "Criterion-driven live increment", language: "text", code: `criterion: "discovery works live on the dev store" ->
  seed dev-store products -> Shopify-backed discovery -> verify natural-language queries live
  -> commit "assistant: live product discovery on dev store"`, explanation: "Each increment makes a live-connectivity/AI-quality criterion pass on the real dev store, then is committed." },
    ],
    resources: [
      res("shopifyAdmin", "Reference live reads during the build.", "reference"),
      res("shopifyApps", "Reference install/run on the dev store.", "reference"),
      res("vitest", "Run the mocked acceptance alongside.", "reference"),
    ],
    exercises: [
      { title: "Live integration + AI features", problem: "Get the app installing on the dev store with real reads and working discovery/grounded answers until those criteria pass.", requirements: ["App installs + reads live", "Discovery + grounding work live", "Connectivity + AI-quality criteria pass", "Incremental commits"], expectedOutput: "A live assistant on the dev store doing discovery and grounded answers over real data.", difficulty: "stretch", completionCriteria: ["Live reads + discovery + grounding work", "Criteria pass"], hints: ["Seed realistic dev-store data", "Keep tool interfaces stable"] },
      { title: "Live + mocked verification", problem: "Confirm the mocked CI suite stays green while verifying the same behaviours live on the dev store.", requirements: ["Mocked CI green", "Live verification of the same criteria", "Note any live-only issues"], expectedOutput: "Behaviours pass both in CI (mocked) and live on the dev store.", difficulty: "medium", completionCriteria: ["CI green", "Live verified"], hints: ["Mocks for speed, live for truth", "Fix live-only issues (rate limits, data shape)"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why build the live Shopify integration before action/approval polish?", answer: "Real connectivity (OAuth install, live reads, discovery, grounding on real data) is the milestone's defining and highest-risk requirement; verifying it first de-risks the milestone. Leaving genuine integration until the end invites late failures (auth, rate limits, data shapes) with no recovery time." },
      { type: "technical", prompt: "Why run both mocked CI tests and live dev-store verification during the build?", answer: "Mocked CI gives fast, deterministic feedback as you build; live dev-store verification catches real-only issues (actual OAuth, rate limits, real data shapes, webhook delivery) that mocks can't. Together they ensure both reliability and genuine integration." },
      { type: "scenario", prompt: "Discovery works in CI (mocked) but returns wrong data live. What likely differs?", answer: "The real Shopify data shape or behaviour differs from the mock — e.g. variant/inventory structure, pagination, or rate limiting. Fix the live mapping/handling and update the mock to match reality so CI reflects actual behaviour." },
    ],
    deliverable: { type: "feature", title: "Live Shopify integration + AI features (build I)", description: "The app installed and reading live on a dev store with working discovery and grounded answers over real data, passing the connectivity and AI-quality criteria in CI and live, in incremental commits." },
    completion: ["The app installs and reads live on a dev store.", "Discovery and grounded answers work live over real data.", "Connectivity and AI-quality criteria pass (CI + live).", ...baseCompletion],
  }),

  day({
    day: 143,
    topic: "Milestone Build II: Actions, Approval, Isolation & Self-Grade",
    summary: "Complete the assistant with guarded actions, merchant approval, isolation, and the full acceptance run.",
    tracks: [T.shopify, T.app, T.agent],
    difficulty: "advanced",
    prerequisites: ["Day 142 live build"],
    dependsOn: [142, 134, 135],
    objectives: [
      "Make guarded actions and merchant approval work live on the dev store.",
      "Verify shop isolation, webhook handling, and auditing end to end.",
      "Run the full acceptance (CI + live) and self-grade.",
      "Produce the demo on the dev store.",
    ],
    theory: [
      { kind: "concept", heading: "Completing the Shopify assistant", body: "With live reads and grounding done, complete the guarded action flow (e.g. a draft order) with merchant approval, and verify shop isolation, webhook handling, and auditing live. Then run the full acceptance (mocked CI + live dev-store verification) so every required capability passes, and finish with an honest self-grade." },
      { kind: "mistakes", heading: "Finishing mistakes", body: "A guarded action that isn't actually gated live, isolation verified only in CI, skipping the live acceptance, and an over-generous self-grade." },
    ],
    examples: [
      { title: "Live hard-path acceptance (excerpt)", language: "text", code: `[ ] Guarded draft order: rejected if invalid (live stock/price); completes only after merchant approval (live)
[ ] Shop isolation holds live (one shop can't read another's data)
[ ] Webhooks verified + processed live; app/uninstalled cleans up
[ ] Every AI action audited; CI (mocked) + live acceptance all green`, explanation: "The safety/action criteria verified live on the dev store, not just mocked." },
    ],
    resources: [
      res("shopifyAdmin", "Reference live action verification.", "reference"),
      res("owaspTop10", "Final shop-isolation pass.", "reference"),
      res("shopifyWebhooks", "Verify live webhook handling.", "reference"),
    ],
    exercises: [
      { title: "Guarded actions + approval live", problem: "Make a guarded action with merchant approval work live, and verify isolation/webhooks/audit end to end.", requirements: ["Guarded action gated live", "Merchant approval live (approve/deny)", "Shop isolation + webhooks + audit verified live", "Full acceptance (CI + live) green"], expectedOutput: "The assistant performs guarded, approved actions on the dev store with isolation and audit.", difficulty: "stretch", completionCriteria: ["Approval gating works live", "Isolation + audit verified"], hints: ["Test approve and deny", "Probe isolation with a second shop if possible"] },
      { title: "Demo + self-grade", problem: "Deliver a dev-store demo (discovery, grounding, guarded action, approval, isolation) and self-grade with gaps.", requirements: ["Live demo of the hard paths", "Self-scored rubric", "Prioritised gaps"], expectedOutput: "A live demo and honest self-assessment for Phase 6.", difficulty: "medium", completionCriteria: ["Hard paths demoed live", "Honest self-grade"], hints: ["Show a guardrail rejection + an approval", "Be candid on gaps"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why verify the guarded-action/approval flow live, not just in mocked CI?", answer: "Because it takes a real action on a real store through genuine Shopify APIs and the actual approval flow; only live verification proves the gating, execution, and audit truly work end-to-end against Shopify. Mocks can't demonstrate the real integration the rubric requires." },
      { type: "technical", prompt: "What must the live acceptance confirm beyond AI quality?", answer: "Genuine connectivity and safety: guarded actions gated and executed only after merchant approval, shop isolation (no cross-shop access), verified/idempotent webhook processing (incl. uninstall), and audited AI actions — all on the dev store, with the mocked CI suite also green." },
      { type: "scenario", prompt: "Approval gating works in CI but the live action executes without waiting. What do you do before Day 150?", answer: "Fix it immediately — an ungated live action is a critical safety failure. Trace the live approval path (persistence/resume, server-side enforcement), ensure execution truly waits for merchant approval live, re-run the live acceptance, and re-demo." },
    ],
    deliverable: { type: "feature", title: "Complete Shopify assistant (build II) + live demo", description: "Guarded actions with live merchant approval, verified shop isolation, webhook handling, and auditing, with the full acceptance (mocked CI + live dev-store) green, a live demo, and an honest self-grade." },
    completion: ["Guarded actions and merchant approval work live on the dev store.", "Shop isolation, webhooks, and auditing are verified live.", "Full acceptance (CI + live) is green; a live demo and self-grade exist.", ...baseCompletion],
  }),

  day({
    day: 144,
    topic: "Shopify + AI Across the Three Career Lenses",
    summary: "Frame the Shopify AI assistant for each career direction and articulate the real-API integration.",
    tracks: [T.shopify, T.app, T.agent],
    difficulty: "intermediate",
    prerequisites: ["Day 143 assistant"],
    dependsOn: [143],
    objectives: [
      "Frame the Shopify assistant for AI app, AI agent, and Shopify+AI roles.",
      "Articulate the real-platform integration and its safety/UX decisions.",
      "Connect it to the full portfolio narrative (Phases 1–5).",
      "Write portfolio talking points emphasising a real, deployed-style integration.",
    ],
    theory: [
      { kind: "concept", heading: "A real-platform integration is rare evidence", body: "Many can build AI demos; far fewer integrate safely with a real commercial platform's APIs, auth, webhooks, rate limits, and merchant data — with guardrails and approval. The Shopify assistant is strong, differentiated evidence across all three tracks: a real AI app, a real tool-using agent over live data, and a genuine Shopify+AI product. It's the capstone of the three-track integration the whole program promised." },
      { kind: "applications", heading: "The portfolio narrative", body: "Phases 1–5 form a story: a secure backend+auth foundation → a safe tool-using agent → grounded knowledge → a durable platform → a real Shopify integration. Being able to tell that arc — and show the hard engineering at each step — is what distinguishes a strong candidate." },
    ],
    examples: [
      { title: "Integration-forward talking point", language: "text", code: `"The assistant connects to real Shopify APIs: OAuth install with per-shop tokens,
Admin GraphQL with cost-aware rate limiting, HMAC-verified idempotent webhooks,
guardrails against live inventory/prices, and merchant approval on high-impact actions —
with shop isolation and audited actions. It's a real platform integration, not a demo."`, explanation: "Leads with the real-integration engineering and safety — the differentiator for commerce-AI roles." },
    ],
    resources: [
      res("shopifyApps", "Reference framing a real app integration.", "reference"),
      res("anthropicTools", "Reference the agent framing over real data.", "reference"),
      res("shopifyAdmin", "Cite the concrete APIs used.", "reference"),
    ],
    exercises: [
      { title: "Three framings + portfolio arc", problem: "Write a 150-word framing of the assistant per career lens and a short narrative connecting Phases 1–5.", requirements: ["3 role-tailored framings", "Real-integration + safety emphasised", "A Phases 1–5 arc"], expectedOutput: "Tailored framings plus a coherent portfolio narrative.", difficulty: "medium", completionCriteria: ["Role fit", "Arc is coherent"], hints: ["Lead with the real integration", "Tell the foundation→agent→RAG→platform→Shopify story"] },
      { title: "Decision defence", problem: "Prepare defences for three key integration decisions (e.g. per-shop tokens, approval gating, cost-aware limits).", requirements: ["3 decisions", "Risk + rationale each", "Evidence of verification"], expectedOutput: "Interview-ready defences of real-integration decisions.", difficulty: "medium", completionCriteria: ["Decisions well-defended", "Evidence cited"], hints: ["Lead with the risk, then the decision", "Cite your tests/live verification"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is a real Shopify integration stronger portfolio evidence than an AI demo?", answer: "It proves you can integrate AI safely with a real commercial platform — genuine OAuth/auth, live APIs with rate limits, verified webhooks, real merchant data, guardrails, and approval — which is far rarer and harder than a self-contained demo, and directly relevant to commerce-AI roles." },
      { type: "technical", prompt: "How would you one-sentence the assistant to a Shopify+AI interviewer?", answer: "A Shopify app whose AI assistant connects to real Admin APIs (per-shop OAuth tokens, cost-aware GraphQL, HMAC-verified idempotent webhooks), does grounded product discovery and order assistance, guardrails actions against live data, and gates high-impact actions behind audited merchant approval with shop isolation." },
      { type: "scenario", prompt: "An interviewer asks you to tell your project story. What arc do you give?", answer: "The Phases 1–5 arc: a secure backend with auth/security and LLM fundamentals → a safe, evaluated tool-using agent → RAG-grounded, measured knowledge → a durable MCP/approval agent platform → a real Shopify integration tying it together — highlighting the hard engineering and safety decisions at each step." },
    ],
    deliverable: { type: "documentation", title: "Portfolio framing + narrative", description: "Three role-tailored framings of the Shopify assistant, a Phases 1–5 portfolio narrative, and interview-ready defences of key real-integration decisions." },
    completion: ["The assistant is framed for all three career lenses.", "The real-integration engineering/safety is articulated.", "A coherent Phases 1–5 portfolio narrative exists.", ...baseCompletion],
  }),

  day({
    day: 145,
    topic: "Shopify Assistant Hardening & Performance",
    summary: "Final performance, cost, and reliability pass on the Shopify integration before the capstone.",
    tracks: [T.shopify, T.app, T.agent],
    difficulty: "advanced",
    prerequisites: ["Days 128, 137, 143"],
    dependsOn: [128, 137, 143],
    objectives: [
      "Optimise Admin API usage (query cost, caching, bulk) for performance.",
      "Confirm reliability under throttling and transient failures.",
      "Verify observability/monitoring covers the Shopify integration.",
      "Freeze a known-good baseline for the capstone.",
    ],
    theory: [
      { kind: "concept", heading: "Performance and reliability on a real platform", body: "Before the capstone, harden the Shopify integration: minimise GraphQL cost and use caching/bulk where appropriate (Day 128), confirm throttle/transient-failure resilience, and ensure monitoring covers API errors/throttle/webhooks (Day 137). Freeze a baseline so the capstone builds on a verified, performant state." },
      { kind: "mistakes", heading: "Hardening gaps", body: "Expensive/unpaced queries, no caching of stable data, untested throttle resilience, monitoring gaps, and no frozen baseline." },
    ],
    examples: [
      { title: "Perf/reliability checklist (excerpt)", language: "text", code: `[ ] Queries minimal-cost + paced by throttleStatus; stable data cached
[ ] Bulk ops for large syncs; re-embed only on change
[ ] Throttle + transient failures handled (verified)
[ ] Monitoring: API errors, throttle, webhook failures
[ ] Baseline tagged`, explanation: "A hardening checklist focused on real-platform performance, cost, and reliability." },
    ],
    resources: [
      res("shopifyAdmin", "Reference cost/limits/bulk for perf.", "reference"),
      res("redis", "Reference caching stable Shopify data.", "reference"),
      res("otel", "Reference monitoring coverage.", "reference"),
    ],
    exercises: [
      { title: "Perf + reliability hardening", problem: "Optimise API usage and confirm throttle/transient resilience, with monitoring coverage, then freeze a baseline.", requirements: ["Reduce query cost + cache stable data", "Throttle/transient resilience verified", "Monitoring covers the integration", "Tag a baseline"], expectedOutput: "A performant, reliable, monitored Shopify integration on a frozen baseline.", difficulty: "hard", completionCriteria: ["Cost/perf improved", "Resilience + monitoring verified"], hints: ["Cache catalog/knowledge, not orders", "Simulate throttling"] },
      { title: "Load behaviour check", problem: "Exercise the assistant under simulated concurrent use and confirm it stays within rate limits and responsive.", requirements: ["Simulate concurrency", "Stay within rate limits", "Responsive under load", "Note bottlenecks"], expectedOutput: "The integration stays within limits and responsive under concurrent use.", difficulty: "medium", completionCriteria: ["Within limits under load", "Bottlenecks noted"], hints: ["Reuse Day 115 concurrency ideas", "Watch throttle budget"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why cache stable Shopify data but not orders?", answer: "Stable data (catalog/product knowledge) changes infrequently, so caching it cuts cost/latency safely (with change-driven invalidation). Orders change state (status/fulfillment) and are time-sensitive, so caching risks serving stale, misleading answers — fetch those fresh." },
      { type: "technical", prompt: "What performance levers reduce Admin API cost/latency?", answer: "Minimal-field, cost-aware queries paced by throttleStatus; caching stable data; bulk operations for large syncs; and re-embedding/re-ingesting only changed items. These keep you within the calculated-cost rate limit and responsive at scale." },
      { type: "scenario", prompt: "Under concurrent use the assistant starts hitting throttle limits. What hardening addresses it?", answer: "Reduce per-query cost, cache stable data to avoid repeat calls, pace by throttleStatus with backoff, use bulk ops for heavy syncs, and limit concurrency (Day 115) — keeping total query cost within the leaky-bucket budget under load." },
    ],
    deliverable: { type: "feature", title: "Hardened, performant Shopify integration", description: "Optimised Admin API usage (cost-aware queries, caching, bulk), verified throttle/transient resilience, monitoring coverage, load-behaviour check, and a tagged baseline." },
    completion: ["Admin API usage is cost-optimised and cached appropriately.", "Throttle/transient resilience and monitoring are verified.", "A known-good baseline is tagged for the capstone.", ...baseCompletion],
  }),

  day({
    day: 146,
    topic: "Capstone Assembly, Documentation & Live Demo Prep",
    summary: "Assemble the final Shopify assistant, docs, and a live dev-store demo against the Day 150 rubric.",
    tracks: [T.shopify, T.app, T.agent],
    difficulty: "advanced",
    prerequisites: ["Day 145 hardening"],
    dependsOn: [145],
    objectives: [
      "Assemble the app, README, and architecture doc to the rubric.",
      "Prepare a live dev-store demo covering install, discovery, grounding, action, approval, isolation.",
      "Dry-run the demo and the full acceptance (CI + live).",
      "Finalise evidence that it connects to real Shopify APIs.",
    ],
    theory: [
      { kind: "concept", heading: "Assembly and real-integration evidence", body: "The Day 150 milestone is judged on a working app connected to real Shopify APIs. Assemble the installable app, a README with architecture and the integration/safety rationale, and evidence of real connectivity (install on a dev store, live reads/actions, webhook logs). A live demo dry run surfaces integration gaps before the real thing." },
      { kind: "applications", heading: "Demo the real integration", body: "The compelling demo moments are the real-platform ones: installing on a dev store via OAuth, a natural-language discovery over the real catalog, a grounded cited answer, a guarded action with merchant approval, and shop isolation — all live. These prove genuine integration, not a mock." },
    ],
    examples: [
      { title: "README outline", language: "text", code: `## Architecture: app (embedded UI + backend) <-> Shopify (OAuth, Admin GraphQL, webhooks) + AI platform
## Integration: per-shop tokens, cost-aware GraphQL, HMAC webhooks, shop isolation
## AI: discovery, grounded answers (metafields), guarded actions + merchant approval
## Evidence: dev-store install, live reads/actions, webhook logs; Running & demo`, explanation: "The README foregrounds the real Shopify integration and the safety/AI features with evidence." },
    ],
    resources: [
      res("shopifyApps", "Reference app packaging/docs.", "reference"),
      res("shopifyAdmin", "Reference the APIs to document.", "reference"),
      res("twelveFactor", "Reference clean run/config docs.", "reference"),
    ],
    exercises: [
      { title: "Assemble + document", problem: "Finalise the app, write the README/architecture doc, and compile evidence of real Shopify connectivity.", requirements: ["Installable app to the rubric", "README: architecture + integration + safety", "Evidence of real connectivity", "Setup/run instructions"], expectedOutput: "A documented, installable app with real-integration evidence.", difficulty: "hard", completionCriteria: ["README complete", "Real-connectivity evidence clear"], hints: ["Lead with the architecture diagram", "Include dev-store install + webhook evidence"] },
      { title: "Live demo dry run", problem: "Dry-run the live dev-store demo and the full acceptance (CI + live); fix anything that surfaces.", requirements: ["Full live demo rehearsal", "Run CI + live acceptance", "Fix gaps"], expectedOutput: "A smooth live demo and green acceptance ahead of Day 150.", difficulty: "medium", completionCriteria: ["Live demo rehearsed", "Acceptance green"], hints: ["Rehearse the install step", "Show a guarded action + approval live"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Which demo moments prove genuine Shopify integration?", answer: "The live, real-platform ones: installing on a dev store via OAuth, natural-language discovery over the real catalog, a grounded cited answer from real metafields, a guarded action with merchant approval executed on the store, and shop isolation — all performed live, not mocked." },
      { type: "technical", prompt: "What real-connectivity evidence should the README include?", answer: "Evidence that it talks to real Shopify APIs: a dev-store OAuth install, examples of live product/order reads, a real guarded action completed after approval, and webhook processing logs — plus how to install and run it, so the integration is demonstrably genuine." },
      { type: "scenario", prompt: "During the live dry run, the OAuth install fails on the dev store. Why fix before Day 150 and how?", answer: "Install is the entry point and a core real-connectivity requirement; without it nothing else can be demoed live. Diagnose the OAuth flow (redirect URI, scopes, token exchange/storage), fix and re-test the install on the dev store, then re-run the live acceptance and rehearse." },
    ],
    deliverable: { type: "documentation", title: "Capstone assembly, README & live demo", description: "The assembled installable app with a README/architecture doc, evidence of real Shopify connectivity, a rehearsed live dev-store demo, and green CI + live acceptance — ready for Day 150." },
    completion: ["The app, README, and real-connectivity evidence are complete.", "The live dev-store demo is rehearsed and acceptance (CI + live) is green.", "Any integration gaps found in dry run are fixed.", ...baseCompletion],
  }),

  day({
    day: 147,
    topic: "Edge Cases, Failure Modes & Final Robustness",
    summary: "Stress the Shopify assistant against failure and edge cases before the capstone.",
    tracks: [T.shopify, T.app, T.agent],
    difficulty: "advanced",
    prerequisites: ["Days 136, 137, 143"],
    dependsOn: [136, 137, 143],
    objectives: [
      "Handle Shopify API failures, throttling, and partial data gracefully.",
      "Handle app lifecycle edge cases (uninstall/reinstall, scope changes, token expiry).",
      "Ensure actions fail safe and never leave inconsistent store state.",
      "Confirm robustness with tests and a dev-store drill.",
    ],
    theory: [
      { kind: "concept", heading: "Robustness on a live platform", body: "Real integrations fail in characteristic ways: API throttling/outages, partial/missing data, token expiry, and lifecycle events (uninstall/reinstall, scope changes). A robust assistant degrades gracefully (honest 'can't do that right now'), fails actions safe (no inconsistent store state — reuse compensation/idempotency), and handles lifecycle cleanly (re-auth on token expiry, cleanup on uninstall)." },
      { kind: "mistakes", heading: "Robustness gaps", body: "Crashing on an API outage, acting on partial data, not re-authing on token expiry, not cleaning up on uninstall, and leaving a half-done action (e.g. draft created but not linked) on failure." },
    ],
    examples: [
      { title: "Fail-safe action + lifecycle (sketch)", language: "text", code: `action failure mid-flow -> compensate/rollback (no inconsistent state) + honest message
token expired/invalid   -> trigger re-auth for that shop (don't silently fail)
app uninstalled         -> remove token + shop data (compliance)
API outage/throttle     -> degrade gracefully, retry/backoff, inform the user`, explanation: "Each failure/lifecycle case has a safe, honest response — no crashes, no inconsistent store state." },
    ],
    resources: [
      res("shopifyWebhooks", "Reference lifecycle (uninstall) handling.", "reference"),
      res("shopifyAuth", "Reference re-auth on token issues.", "reference"),
      res("owaspCheat", "Fail-safe/business-logic robustness.", "reference"),
    ],
    exercises: [
      { title: "Failure + lifecycle robustness", problem: "Handle API failures/throttling, token expiry, and uninstall/reinstall gracefully, with fail-safe actions.", requirements: ["Graceful API-failure handling", "Re-auth on token expiry", "Uninstall cleanup + reinstall", "Fail-safe actions (no inconsistent state)"], expectedOutput: "The assistant degrades gracefully and never leaves the store inconsistent.", difficulty: "stretch", completionCriteria: ["Graceful degradation", "No inconsistent state", "Lifecycle handled"], hints: ["Reuse compensation/idempotency (Day 106/97)", "Re-auth instead of silent failure"] },
      { title: "Robustness drill", problem: "Run a drill on the dev store injecting failures (throttle, forced error, token invalidation) and confirm correct behaviour.", requirements: ["Inject ≥3 failure types", "Confirm graceful/safe handling", "Document outcomes"], expectedOutput: "A documented drill proving robust failure handling.", difficulty: "medium", completionCriteria: ["Failures handled correctly", "Documented"], hints: ["Invalidate the token to test re-auth", "Force a userError to test action rollback"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What does 'fail safe' mean for a Shopify commerce action?", answer: "If an action fails partway, the store is never left in an inconsistent state — via idempotency and compensating rollback (Days 97/106), a failed action either fully completes or fully undoes, and the user gets an honest message, rather than a half-applied change (e.g. charged but no order)." },
      { type: "technical", prompt: "How should the app handle an expired/invalid shop token?", answer: "Trigger re-authentication for that shop (re-run OAuth to get a fresh token) rather than silently failing or crashing, since the token is required for Admin API calls. Until re-auth, degrade gracefully and inform the user/merchant." },
      { type: "scenario", prompt: "A merchant uninstalls then reinstalls your app. What must happen at each step?", answer: "On uninstall: handle the app/uninstalled webhook to remove the stored token and the shop's data (compliance). On reinstall: complete OAuth again to obtain a fresh token and re-establish state — so the app works cleanly without stale/leftover data." },
    ],
    deliverable: { type: "feature", title: "Robust, fail-safe Shopify assistant", description: "Graceful handling of API failures/throttling, token expiry (re-auth), and uninstall/reinstall lifecycle, with fail-safe actions (no inconsistent store state), proven by tests and a dev-store drill." },
    completion: ["API failures, throttling, and partial data are handled gracefully.", "Token expiry triggers re-auth; uninstall/reinstall handled cleanly.", "Actions fail safe (no inconsistent state), proven by a drill.", ...baseCompletion],
  }),

  day({
    day: 148,
    topic: "Final Verification & Capstone Readiness",
    summary: "Last check: real connectivity, AI features, safety, and docs all verified and frozen.",
    tracks: [T.shopify, T.app, T.agent],
    difficulty: "advanced",
    prerequisites: ["Days 145, 146, 147"],
    dependsOn: [145, 146, 147],
    objectives: [
      "Run the full acceptance (CI + live) once more and confirm green.",
      "Confirm install, discovery, grounding, action, approval, isolation, and robustness.",
      "Finalise documentation and the live demo script.",
      "Prepare an honest self-assessment template for Day 150.",
    ],
    theory: [
      { kind: "concept", heading: "Readiness check", body: "The day before the capstone is for verification and stabilising, not new features: run the full acceptance (CI + live), confirm each required capability live on the dev store, re-rehearse the demo, finalise docs, and prepare the self-assessment. Freeze scope — adding integration features now risks breaking real connectivity with no time to recover." },
      { kind: "mistakes", heading: "Readiness mistakes", body: "Adding integration scope the night before, skipping the live acceptance, and an unrehearsed live demo (where install/connectivity can surprise you)." },
    ],
    examples: [
      { title: "Readiness checklist (excerpt)", language: "text", code: `[ ] CI (mocked) + live dev-store acceptance: green
[ ] Install, discovery, grounding, guarded action+approval, isolation, robustness: confirmed live
[ ] README + architecture + real-connectivity evidence: complete
[ ] Self-assessment template ready; NO new scope`, explanation: "A stabilise-and-verify checklist specific to a live integration — the right use of the day before." },
    ],
    resources: [
      res("shopifyApps", "Final app readiness check.", "reference"),
      res("vitest", "Run the mocked acceptance.", "reference"),
      res("shopifyAdmin", "Final live verification.", "reference"),
    ],
    exercises: [
      { title: "Final verification", problem: "Run full acceptance (CI + live), confirm all required capabilities live, and freeze everything.", requirements: ["CI + live acceptance green", "Each capability confirmed live", "Docs/demo finalised", "No new scope"], expectedOutput: "A verified, frozen Shopify assistant ready to present.", difficulty: "medium", completionCriteria: ["All green + confirmed live", "Frozen"], hints: ["Stabilise, don't extend", "Re-verify the install live"] },
      { title: "Self-assessment template", problem: "Prepare a rubric-aligned self-assessment template (scores, evidence, gaps).", requirements: ["Rubric-aligned", "Score + evidence per criterion", "Gap section"], expectedOutput: "A ready self-assessment template for Day 150.", difficulty: "easy", completionCriteria: ["Rubric-aligned", "Gap section present"], hints: ["One row per rubric item", "Leave room for honest gaps"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why is the day before a live-integration capstone especially about stabilising?", answer: "Live integrations have extra failure surfaces (OAuth install, rate limits, real data, webhooks) that can surprise you; adding scope now risks breaking real connectivity with no time to recover. The day is best spent re-verifying live, rehearsing, and freezing — not adding features." },
      { type: "technical", prompt: "What must final verification confirm for this milestone specifically?", answer: "That both the mocked CI suite and the live dev-store acceptance are green, and that install, discovery, grounding, guarded action + approval, shop isolation, and robustness all work live — i.e. genuine Shopify connectivity and all required capabilities, verified end-to-end." },
      { type: "scenario", prompt: "You want to add one more Shopify feature the night before. What's the disciplined choice?", answer: "Don't — freeze scope. A new integration feature could break real connectivity or auth with no time to re-verify live. Note it as a post-milestone improvement, keep the verified integration stable, and focus on live verification and demo rehearsal." },
    ],
    deliverable: { type: "documentation", title: "Capstone readiness verification", description: "A final green acceptance (CI + live), confirmation of all required capabilities live on the dev store, finalised docs/demo, and a rubric-aligned self-assessment template — scope frozen." },
    completion: ["Full acceptance (CI + live) is green and all capabilities confirmed live.", "Docs and the live demo are finalised; scope is frozen.", "A self-assessment template is ready for Day 150.", ...baseCompletion],
  }),

  day({
    day: 149,
    topic: "Merchant Value & Go-to-Market Framing",
    summary: "Articulate the assistant's merchant value and how it would reach merchants — the product lens.",
    tracks: [T.shopify, T.app],
    difficulty: "intermediate",
    prerequisites: ["Days 139, 144"],
    dependsOn: [139, 144],
    objectives: [
      "Articulate the concrete merchant value (time saved, conversion, support deflection).",
      "Map features to merchant pain points.",
      "Sketch a go-to-market/pricing frame at a high level.",
      "Connect product thinking to the engineering you built.",
    ],
    theory: [
      { kind: "concept", heading: "Engineering meets product", body: "A strong engineer can also articulate why the work matters to users. For the Shopify assistant: what merchant pain does it solve (support load, product discovery, order queries), what value (time saved, higher conversion, fewer support tickets), and how it would reach merchants (App Store, pricing tied to value). Being able to connect your engineering to merchant value makes you more effective and more hireable." },
      { kind: "applications", heading: "Value-to-feature mapping", body: "Each feature should map to a merchant outcome: grounded Q&A → support deflection; discovery/recommendations → conversion; order assistance → fewer 'where's my order' tickets; approval/controls → trust. Articulating these links is product thinking that complements the engineering." },
    ],
    examples: [
      { title: "Value map (sketch)", language: "text", code: `pain: support overload      -> feature: grounded cited Q&A -> value: ticket deflection
pain: low discovery/conv    -> feature: AI discovery/recs   -> value: higher conversion
pain: 'where is my order'   -> feature: order assistance     -> value: fewer tickets
pain: trust in AI actions   -> feature: approval + audit      -> value: merchant confidence`, explanation: "Each feature ties to a merchant pain and a measurable value — the product narrative behind the engineering." },
    ],
    resources: [
      res("shopifyApps", "Reference app pricing/distribution concepts.", "reference"),
      res("shopify", "Reference merchant needs/use cases.", "reference"),
      res("shopifyPolaris", "Reference merchant-facing UX value.", "reference"),
    ],
    exercises: [
      { title: "Value & GTM frame", problem: "Write a value-to-feature map and a high-level go-to-market/pricing frame for the assistant.", requirements: ["Feature→pain→value mapping", "Who the merchant is", "A high-level GTM/pricing idea", "Tie to the engineering"], expectedOutput: "A concise product/value framing of the assistant.", difficulty: "medium", completionCriteria: ["Value mapping clear", "GTM frame sensible"], hints: ["Tie each feature to an outcome", "Pricing can tie to value delivered"] },
      { title: "Pitch", problem: "Write a 2-minute merchant pitch for the assistant connecting value and trust.", requirements: ["Lead with merchant value", "Address trust/controls", "Concise + concrete"], expectedOutput: "A concise, value-and-trust-forward merchant pitch.", difficulty: "easy", completionCriteria: ["Value-led", "Trust addressed"], hints: ["Lead with the pain solved", "Mention approval/controls for trust"] },
    ],
    questions: [
      { type: "conceptual", prompt: "Why should an engineer be able to articulate merchant value, not just features?", answer: "Because features only matter insofar as they solve real user problems; connecting engineering to merchant outcomes (deflected tickets, higher conversion, trust) makes you build the right things, communicate impact, and be more effective and hireable — product thinking complements engineering." },
      { type: "technical", prompt: "Map two assistant features to concrete merchant value.", answer: "Grounded cited Q&A → support ticket deflection (fewer repetitive questions reach staff); AI product discovery/recommendations → higher conversion (shoppers find relevant, in-stock products faster). Each feature ties to a measurable merchant outcome." },
      { type: "scenario", prompt: "A merchant asks 'why should I trust an AI to touch my store?'. How do you answer with both value and safety?", answer: "Lead with value (it deflects support load, improves discovery/conversion, answers order questions), then address trust directly: high-impact actions require your approval, actions are audited and reversible where possible, answers are grounded and cited, and you control what it can do — so you get the value while staying in control." },
    ],
    deliverable: { type: "documentation", title: "Merchant value & GTM framing", description: "A feature→pain→value map, a high-level go-to-market/pricing frame, and a concise merchant pitch connecting value, trust, and the engineering." },
    completion: ["Features are mapped to merchant pains and value.", "A high-level GTM/pricing frame exists.", "A value-and-trust-forward merchant pitch is written.", ...baseCompletion],
  }),

  day({
    day: 150,
    topic: "MILESTONE: Shopify AI Assistant Connected to Real Shopify APIs",
    summary: "Deliver and demonstrate a real Shopify app whose AI assistant operates on live store data safely — the Phase 5 capstone.",
    tracks: [T.shopify, T.app, T.agent],
    difficulty: "advanced",
    prerequisites: ["All of Phase 5"],
    dependsOn: [142, 143, 148],
    objectives: [
      "Deliver the Shopify assistant meeting the Day 150 rubric end to end, connected to real Shopify APIs.",
      "Demonstrate install, discovery, grounded answers, a guarded action with merchant approval, and shop isolation — live.",
      "Show AI quality and real-integration safety together.",
      "Document architecture/decisions; self-assess against the rubric.",
    ],
    theory: [
      { kind: "concept", heading: "What the capstone proves", body: "Day 150 delivers a real Shopify app whose AI assistant connects to live Admin APIs: OAuth install with per-shop tokens, cost-aware GraphQL, HMAC-verified webhooks, grounded product/order answers, discovery over the real catalog, guardrailed actions with merchant approval, shop isolation, and auditing. It makes the whole program's three-track integration concrete on a real commerce platform." },
      { kind: "architecture", heading: "Reference architecture", body: "Embedded app (UI + backend) ↔ Shopify (OAuth, Admin GraphQL, webhooks) + the AI platform (agent, tools over the Shopify client, RAG grounding, guardrails, merchant approval, audit). Mocked CI + live dev-store acceptance validate it; the README foregrounds the real integration and safety." },
      { kind: "applications", heading: "Toward Phase 6", body: "Phase 6 productionises everything: observability, deployment, and turning this into a polished portfolio with interview preparation. This capstone is the centrepiece project of that portfolio." },
    ],
    examples: [
      { title: "Capstone acceptance (excerpt)", language: "text", code: `GIVEN the app installed on a dev store with real data
WHEN a merchant/customer uses the assistant live
THEN it reads real products/orders, does grounded cited answers and discovery,
guardrails a real action and completes it only after merchant approval,
isolates shops, verifies/processes webhooks, and audits actions,
AND CI (mocked) + live acceptance are green with AI quality at target.`, explanation: "The full rubric — real connectivity, AI quality, and safety — as verifiable live behaviour." },
    ],
    resources: [
      res("shopifyAdmin", "Final real-API reference."),
      res("shopifyApps", "Final app/review reference.", "reference"),
      res("owaspTop10", "Final isolation/security pass.", "reference"),
    ],
    exercises: [
      { title: "Ship the capstone", problem: "Deliver and verify the Shopify assistant against the Day 150 rubric, connected to real Shopify APIs.", requirements: ["Installs + reads live", "Discovery + grounded answers live", "Guarded action + merchant approval live", "Shop isolation + webhooks + audit", "CI + live acceptance green", "README + architecture doc"], expectedOutput: "A running Shopify app on a dev store meeting the rubric with real API connectivity.", difficulty: "stretch", completionCriteria: ["All rubric sections met", "Real connectivity proven live", "Acceptance green"], hints: ["Run CI + live acceptance", "Lead the demo with the live install"] },
      { title: "Live demo + self-grade", problem: "Demonstrate the live flow and self-grade against the rubric with a prioritised gap list for Phase 6.", requirements: ["Live demo: install, discovery, grounding, action+approval, isolation", "Self-scored rubric", "Prioritised gaps"], expectedOutput: "A live demo and honest self-assessment feeding Phase 6.", difficulty: "medium", completionCriteria: ["Live demo covers the required capabilities", "Honest self-grade"], hints: ["Show a guardrail rejection + an approval live", "Gaps guide productionisation"] },
    ],
    questions: [
      { type: "conceptual", prompt: "What makes this capstone the concrete realisation of the program's three-track promise?", answer: "It is simultaneously a real AI application (authenticated, grounded, reliable), a real tool-using AI agent (operating over live store data with guardrails and approval), and a real Shopify+AI integration (OAuth, Admin APIs, webhooks on an actual store) — the three career directions unified in one working product on a real platform." },
      { type: "technical", prompt: "What real-integration capabilities must the live demo show?", answer: "OAuth install on a dev store with per-shop tokens, live product/order reads, natural-language discovery and grounded cited answers over real data, a guardrailed action completed only after merchant approval, verified webhook processing, and shop isolation — all live, not mocked." },
      { type: "scenario", prompt: "A reviewer asks how it stays safe operating on a real store. Summarise.", answer: "Per-shop OAuth tokens and strict shop isolation (no cross-shop access), session-token-verified requests, HMAC-verified idempotent webhooks, guardrails against live inventory/prices with server-authoritative pricing, merchant approval on high-impact actions, audited AI actions, and fail-safe actions that never leave inconsistent store state — all verified by mocked CI plus live dev-store acceptance." },
    ],
    deliverable: { type: "milestone", title: "Shopify AI Assistant on real Shopify APIs (Phase 5 capstone)", description: "A complete, demonstrated Shopify app whose AI assistant connects to live Admin APIs — install, discovery, grounded answers, guarded actions with merchant approval, shop isolation, webhooks, and auditing — with mocked CI + live acceptance green, documentation, and an honest self-assessment." },
    completion: ["The app meets the Day 150 rubric connected to real Shopify APIs.", "Install, discovery, grounding, guarded action + approval, and isolation are demonstrated live.", "CI + live acceptance are green and AI quality is at target.", "A README/architecture doc and honest self-assessment exist.", ...baseCompletion],
  }),
];
