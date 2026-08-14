# Tech Stack

- **Framework**: TanStack Start (Full-stack React, SSR, Vite)
- **State & Data Fetching**: TanStack Query
- **AI Orchestration**: LangGraph (TypeScript)
- **LLM & Embeddings**: Provider-switchable via `src/llm/provider.ts` + `LLM_PROVIDER` env var (`gemini` default, `ollama` for local/offline testing). Gemini uses `@langchain/google-genai` (`gemini-flash-latest` for chat, `gemini-embedding-001` for embeddings) via `GOOGLE_API_KEY`; Ollama uses `@langchain/ollama` against a local server (`OLLAMA_MODEL`, `OLLAMA_EMBEDDING_MODEL`, `OLLAMA_BASE_URL`). Switched from OpenAI to Gemini 2026-07-31; provider abstraction + local opt-in added 2026-08-14.
- **Vector Database**: hnswlib-node + pdf-parse (v2 `PDFParse` class API, not the old default-export function)
- **Relational Database**: better-sqlite3
- **Voice/Audio**: Web Speech API

## Backlog
- **OpenRouter support**: not yet implemented. Would let us A/B test model vendors (and access free-tier models) behind one OpenAI-compatible key, without adding a third provider-specific SDK. Add as a third `LLM_PROVIDER` option in `src/llm/provider.ts` if/when needed — no urgency, Gemini free tier + local Ollama cover current testing needs.
