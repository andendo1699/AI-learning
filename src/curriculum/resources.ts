// Central catalog of REAL, official / reputable documentation URLs.
// Phase files reference these by key so no URL is ever invented and links stay
// consistent across the curriculum. Each entry points at a stable landing page;
// the per-day `section` string tells the learner which part to read.

import type { ResourceSpec } from "./types.js";

type Doc = { title: string; url: string; type?: ResourceSpec["type"] };

export const DOC = {
  // Language & runtime
  node: { title: "Node.js API Documentation", url: "https://nodejs.org/docs/latest/api/" },
  nodeGuides: { title: "Node.js Guides", url: "https://nodejs.org/en/learn" },
  ts: { title: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html" },
  tsConfig: { title: "TypeScript tsconfig Reference", url: "https://www.typescriptlang.org/tsconfig" },
  mdnHttp: { title: "MDN — HTTP", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP" },
  mdnJs: { title: "MDN — JavaScript Reference", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },

  // Web framework & API
  express: { title: "Express 4.x API Reference", url: "https://expressjs.com/en/4x/api.html" },
  expressRouting: { title: "Express — Routing Guide", url: "https://expressjs.com/en/guide/routing.html" },
  expressMw: { title: "Express — Using Middleware", url: "https://expressjs.com/en/guide/using-middleware.html" },
  expressError: { title: "Express — Error Handling", url: "https://expressjs.com/en/guide/error-handling.html" },
  rest: { title: "MDN — An overview of HTTP", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview" },
  statusCodes: { title: "MDN — HTTP response status codes", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" },
  graphql: { title: "GraphQL — Learn", url: "https://graphql.org/learn/" },
  zod: { title: "Zod Documentation", url: "https://zod.dev/" },

  // Data
  prisma: { title: "Prisma Documentation", url: "https://www.prisma.io/docs" },
  prismaSchema: { title: "Prisma Schema Reference", url: "https://www.prisma.io/docs/orm/prisma-schema" },
  prismaClient: { title: "Prisma Client API", url: "https://www.prisma.io/docs/orm/prisma-client" },
  prismaRelations: { title: "Prisma — Relations", url: "https://www.prisma.io/docs/orm/prisma-schema/data-model/relations" },
  prismaMigrate: { title: "Prisma Migrate", url: "https://www.prisma.io/docs/orm/prisma-migrate" },
  sqlite: { title: "SQLite Documentation", url: "https://www.sqlite.org/docs.html" },
  postgres: { title: "PostgreSQL Documentation", url: "https://www.postgresql.org/docs/" },
  redis: { title: "Redis Documentation", url: "https://redis.io/docs/latest/" },

  // Auth & security
  jwtRfc: { title: "RFC 7519 — JSON Web Token", url: "https://datatracker.ietf.org/doc/html/rfc7519", type: "spec" },
  jwtIntro: { title: "jwt.io — Introduction to JSON Web Tokens", url: "https://jwt.io/introduction" },
  oauth: { title: "OAuth 2.0", url: "https://oauth.net/2/" },
  oauthRfc: { title: "RFC 6749 — The OAuth 2.0 Authorization Framework", url: "https://datatracker.ietf.org/doc/html/rfc6749", type: "spec" },
  bcrypt: { title: "bcrypt (npm)", url: "https://www.npmjs.com/package/bcrypt" },
  owaspTop10: { title: "OWASP Top Ten", url: "https://owasp.org/www-project-top-ten/" },
  owaspCheat: { title: "OWASP Cheat Sheet Series", url: "https://cheatsheetseries.owasp.org/" },
  owaspAuthn: { title: "OWASP — Authentication Cheat Sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html" },

  // LLMs
  anthropic: { title: "Anthropic / Claude API Docs", url: "https://docs.anthropic.com/en/home" },
  anthropicMessages: { title: "Anthropic — Messages API", url: "https://docs.anthropic.com/en/api/messages" },
  anthropicTools: { title: "Anthropic — Tool use", url: "https://docs.anthropic.com/en/docs/build-with-claude/tool-use" },
  openai: { title: "OpenAI Platform Docs", url: "https://platform.openai.com/docs/overview" },
  openaiChat: { title: "OpenAI — Text generation", url: "https://platform.openai.com/docs/guides/text-generation" },
  openaiFn: { title: "OpenAI — Function calling", url: "https://platform.openai.com/docs/guides/function-calling" },
  openaiEmbed: { title: "OpenAI — Embeddings", url: "https://platform.openai.com/docs/guides/embeddings" },
  promptEng: { title: "Anthropic — Prompt engineering overview", url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview" },

  // Agents / RAG / vectors
  langchain: { title: "LangChain.js Documentation", url: "https://js.langchain.com/docs/introduction/" },
  langgraph: { title: "LangGraph.js Documentation", url: "https://langchain-ai.github.io/langgraphjs/" },
  pinecone: { title: "Pinecone Documentation", url: "https://docs.pinecone.io/" },
  chroma: { title: "Chroma Documentation", url: "https://docs.trychroma.com/" },
  pgvector: { title: "pgvector (GitHub)", url: "https://github.com/pgvector/pgvector" },
  mcp: { title: "Model Context Protocol — Introduction", url: "https://modelcontextprotocol.io/introduction" },
  mcpSpec: { title: "Model Context Protocol — Specification", url: "https://spec.modelcontextprotocol.io/", type: "spec" },
  ragSurvey: { title: "Retrieval-Augmented Generation (original paper, arXiv)", url: "https://arxiv.org/abs/2005.11401", type: "reference" },
  react: { title: "ReAct: Reasoning + Acting (arXiv)", url: "https://arxiv.org/abs/2210.03629", type: "reference" },

  // Shopify
  shopify: { title: "Shopify.dev Documentation", url: "https://shopify.dev/docs" },
  shopifyApps: { title: "Shopify — Build apps", url: "https://shopify.dev/docs/apps" },
  shopifyAuth: { title: "Shopify — App authentication (OAuth)", url: "https://shopify.dev/docs/apps/auth" },
  shopifyAdmin: { title: "Shopify — Admin GraphQL API", url: "https://shopify.dev/docs/api/admin-graphql" },
  shopifyStorefront: { title: "Shopify — Storefront API", url: "https://shopify.dev/docs/api/storefront" },
  shopifyWebhooks: { title: "Shopify — Webhooks", url: "https://shopify.dev/docs/apps/build/webhooks" },
  shopifyCli: { title: "Shopify CLI", url: "https://shopify.dev/docs/api/shopify-cli" },
  shopifyFunctions: { title: "Shopify Functions", url: "https://shopify.dev/docs/apps/build/functions" },
  shopifyPolaris: { title: "Shopify Polaris", url: "https://polaris.shopify.com/" },

  // Testing / ops / deploy
  vitest: { title: "Vitest Documentation", url: "https://vitest.dev/guide/" },
  jest: { title: "Jest Documentation", url: "https://jestjs.io/docs/getting-started" },
  docker: { title: "Docker Documentation", url: "https://docs.docker.com/" },
  otel: { title: "OpenTelemetry Documentation", url: "https://opentelemetry.io/docs/" },
  github: { title: "GitHub Actions Documentation", url: "https://docs.github.com/en/actions" },
  twelveFactor: { title: "The Twelve-Factor App", url: "https://12factor.net/" },
} satisfies Record<string, Doc>;

export type DocKey = keyof typeof DOC;

// Build a ResourceSpec from a catalog key + the section to read.
export function res(key: DocKey, section: string, type?: ResourceSpec["type"]): ResourceSpec {
  const d = DOC[key];
  return { title: d.title, url: d.url, section, type: type ?? (d as Doc).type ?? "official" };
}
