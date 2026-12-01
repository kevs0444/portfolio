---
type: engineering
bop_ai: false
---

# Portfolio Architecture Overview

- **Framework:** Single Next.js App Router application (`app/page.tsx`, `app/personal/page.tsx`, `app/globals.css`, `app/layout.tsx`).
- **Unified Three.js 3D Career Console (`app/components/CareerMap3D.tsx`, `app/data/metroManilaMapData.ts`, `tests/career-map.test.cjs`):** Persistent WebGL scene defaulting to the 5-stage **`3D Career Graph`** (`01 RTU Pasig` -> `05 Target Role` with floating photo cards and hover elevation) and smoothly morphing to the **`3D Context Map`** (Metro Manila diorama preserving the ~560 m Udenna Tower <-> Three/NEO BGC gap), guarded by bounded rAF/morph deltas and Building+District location privacy tests.
- **Bop AI Pipeline (`app/api/chat/route.ts`, `app/lib/bop-engine.ts`, `app/lib/vault-retrieval.ts`):**
  - Unified **Crisp AI / Data Console** engine with BM25 + 1-hop `[[wikilink]]` Obsidian retrieval (full-vault fallback for broad comparisons), matched `0.15` temperature, deterministic Voice-Guard filler stripping (`app/lib/chat-format.ts`), and code-verified `sources[]` pills in the chat UI.
  - Dynamic per-intent provider routing across configured keys: `portfolio`/`analysis` -> `Gemini -> Groq -> Cerebras`; `quick` -> `Groq -> Cerebras -> Gemini`; `technical` -> `Groq -> Gemini -> Cerebras` (`app/lib/groq.ts`, `app/lib/gemini.ts`, `app/lib/cerebras.ts`).
  - Rate-limited via Upstash Redis (`app/lib/rate-limit.ts`) with in-memory fallback.
  - Knowledge base is compiled at build/dev time by `scripts/sync-brain.mjs` from `Portfolio/**/*.md` (`bop_ai: true`) into structured `VAULT_NOTES` in `app/data/generated-knowledge.ts`.
- **Asset & Data Sync Scripts (`npm run sync:all`):**
  1. `scripts/sync-resume.mjs` — Syncs `D:\Job Related\Resume\Mar_Kevin_Alcantara_Resume.pdf` -> `public/assets/resume.pdf` + `resume-preview.png`.
  2. `scripts/sync-certificates.mjs` — Syncs `D:\Job Related\Certificate` -> `public/assets/images/certifications/`, `app/data/generated-certificates.ts`, and `Portfolio/05-Certifications/*.md`.
  3. `scripts/sync-brain.mjs` — Compiles `Portfolio/` -> `app/data/generated-knowledge.ts`.

Related: [[00-Home]] | [[Design-System]] | [[Obsidian-Antigravity-Setup]] | [[ADR-001-Obsidian-Second-Brain]] | [[ADR-002-Unified-ThreeJS-Career-Console]] | [[ADR-003-Bop-AI-Obsidian-Retrieval-and-Dynamic-Routing]]
