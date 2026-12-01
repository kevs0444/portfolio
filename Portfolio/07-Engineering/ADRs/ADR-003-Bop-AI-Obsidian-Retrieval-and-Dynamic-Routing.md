---
type: adr
status: accepted
date: 2026-12-02
bop_ai: false
---

# ADR-003: Bop AI Obsidian Hybrid Retrieval, Crisp AI Console Voice, and Dynamic Multi-API Routing

## Context
Previously, `scripts/sync-brain.mjs` flattened all `bop_ai: true` Obsidian notes into a single unstructured string, stripping note titles, categories, and `[[wikilinks]]`. Additionally, `/api/chat` used a fixed `Groq -> Gemini -> Cerebras` cascade and instructed Bop AI to sound like a conversational human, causing persona drift across providers and generic chatty filler.

## Decision
1. **Structured Obsidian Index (`scripts/sync-brain.mjs`):** Compile each `bop_ai: true` note into `VaultNote` records (`id`, `title`, `category`, `order`, `links[]`, `content`) in pure-relative `app/data/generated-knowledge.ts`, preserving backward-compatible `buildKnowledgeBase()`.
2. **Zero-Dependency Hybrid Retrieval (`app/lib/vault-retrieval.ts`):** Score notes with BM25 fielded weighting (`3.0x` title/category boost) and expand 1-hop incoming/outgoing `[[wikilinks]]` (capped at 7 notes), attaching project accuracy guardrails and falling back to the full structured vault for broad `analysis`/overview queries or zero-hit queries.
3. **Unified Bop AI Engine & Crisp AI Console Persona (`app/lib/bop-engine.ts`, `app/lib/chat-format.ts`):**
   - Replace human-like chat instructions with a strict **Crisp AI / Data Console** system contract (analytical software identity, evidence-first, zero small-talk, hard lexical bans, 3 few-shot anchors, matched `temperature: 0.15`, and deterministic Voice-Guard filler stripping).
   - Route dynamically per `QuestionKind` across configured keys: `portfolio`/`analysis` -> `Gemini -> Groq -> Cerebras`; `quick` -> `Groq -> Cerebras -> Gemini`; `technical` -> `Groq -> Gemini -> Cerebras`.
4. **Deterministic Source Pills (`app/api/chat/route.ts`, `app/page.tsx`, `app/globals.css`):** Return code-computed `sources: string[]` from retrieved Obsidian notes and render monochrome `.chat-source-pill` tags under assistant replies.

## Consequences
- **Positive:** Smaller, faster, more accurate prompts per query; consistent non-human analytical voice across Gemini, Groq, and Cerebras; automatic failover regardless of which subset of API keys is configured; zero external vector DB required on Vercel.
- **Guardrail:** All modules imported by `app/api/chat/route.ts` must continue using pure relative extensionless `.ts` imports so `tests/groq.test.cjs` runs cleanly.

Related: [[00-Home]] | [[Architecture-Overview]] | [[ADR-001-Obsidian-Second-Brain]] | [[AI-Agent-Engineering-Playbook]]
