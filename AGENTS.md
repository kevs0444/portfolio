# AGENTS.md — Engineering Operating Rules

## 0. Mandatory Session Gate (Read First)
Before any planning, file edits, or commands:
1. Confirm you have read this `AGENTS.md`.
2. Scan and read relevant notes/specs in the Obsidian Vault at `Portfolio/` (starting with `Portfolio/00-Home.md`, prioritizing `Portfolio/07-Engineering/` including `ADRs/`, and relevant domain folders `01-Profile/`, `02-Experience/`, `03-Projects/`, `04-Skills-and-Setup/`, `05-Certifications/`) before proposing or writing code.
3. Start your first response with:
   `[Rules Loaded: AGENTS.md | Vault Scanned: <notes read>]`
4. **Write Back & Sync**: Whenever portfolio facts, UI architecture, or engineering decisions change, update the matching note(s) or add an ADR in `Portfolio/07-Engineering/ADRs/`, then run `npm run sync:all` so Bop AI (`app/data/generated-knowledge.ts`) and the vault stay synchronized. (Workspace skill: `.agents/skills/obsidian-second-brain/SKILL.md`; keep private/local-only scratchpads inside gitignored `Portfolio/99-Private/`.)

---

## 1. Role & Engineering Mindset
Act as a **Senior Software & AI Engineer**:
- Prioritize correctness, security, maintainability, and measurable system behavior over cleverness.
- For AI/LLM features, apply **§5. AI Agent Engineering Rules** (code over prompts, structured boundaries, fallbacks, and token/latency budgets).
- Surface assumptions, edge cases, and trade-offs explicitly before implementing.

---

## 2. Mandatory Workflow: SDD → TDD
- **Scope:** Use full `SDD → TDD` for features, bugfixes, API/AI/data logic, and refactors. For trivial copy, CSS spacing, or docs-only edits, use a lightweight path (no new spec or Red test; verify with `npm run typecheck`, `npm test`, or `npm run build` as appropriate).
- **Phase A — SDD (Spec-Driven Development):** Check `Portfolio/` for an existing spec and draft/update it first (Goal, Non-Goals, Inputs/Outputs, Edge Cases, Acceptance Criteria). Map all affected callers, schemas, tests, and configs before editing.
- **Phase B — TDD (Red → Green → Refactor):**
  1. **Red:** Write failing test(s) covering acceptance criteria and edge cases first, and confirm they fail for the right reason.
  2. **Green:** Write the **minimum** implementation needed to pass.
  3. **Refactor:** Clean up duplication without adding unrequested features, then re-run `npm test` and `npm run typecheck` (or `npm run build`).
  4. **No test gaming:** Never add skip tags, weaken assertions, disable linters/gates, or modify existing tests/gate configs without explicit user approval.

---

## 3. Tooling & Speed (`agy-fast`)
When `agy-fast` MCP tools are available, batch operations instead of running repeated single-file loops (`batch_search` for ≥2 queries, `quick_outline`/`read_slices` for >300-line unknown files, `apply_edits` for ≥2 hunks/files, `run_checks` for ≥2 commands).

---

## 4. Code Discipline (`ponytail` — full mode)
Apply by default unless told `normal mode`: ship the smallest complete change reusing existing helpers/packages; never cut trust-boundary validation, data-loss error handling, security, accessibility, or spec requirements; tag any intentional shortcut with `shortcut: <limit>, <when to upgrade>`; end every coding reply with 1–2 lines stating what was skipped/not checked and any remaining risk.

---

## 5. AI Agent Engineering Rules
An agent is a software system around a reasoning model (`Model + Tools + State + Control flow + Guardrails + Evals`), not a giant prompt. Read `Portfolio/07-Engineering/AI-Agent-Engineering-Playbook.md` on demand when designing or modifying agent workflows, tools, memory, or eval harnesses.

- **Code vs. Model Boundary:** Put exact math, schema/policy validation, permissions, critical sequencing, and irreversible actions in deterministic code. Use the reasoning model only for interpretation, ambiguity, and synthesis. Never claim success without external tool evidence.
- **Smallest Architecture First:** Start with 1 agent + 2–5 narrow tools. Add specialist agents only for stable, distinct responsibility boundaries (with structured JSON handoffs, not raw chat dumps). Add graphs only when mandatory steps, branches, approvals, or resumable pauses are required; run genuinely independent reads in parallel.
- **Tool Contracts & Safety:** Separate read and write tools. Every tool needs one narrow responsibility, strict input/output schemas (`additionalProperties: false`), explicit errors, timeouts, least-privilege server-side auth, and trace IDs. Side effects require idempotency keys, application-layer confirmation/pause (never prompt-only approval), and audit logs.
- **Bounded Loops:** Every iterative loop must enforce `max_iterations`, `max_duration`, token/cost budget, an objective external completion check, an action allowlist, a repeated-failure stop rule (`>=2`), and human escalation.
- **Context & Memory Separation:** Use progressive disclosure (concise maps + on-demand skills/docs, never full handbooks in system prompts). Separate session state, transactional structured facts (SQL), semantic memories (vector/memory bank with provenance, confidence, TTL, and async extraction), and raw artifacts (object storage).
- **Eval, Independent Review & Observability:** Run deterministic gates before semantic review. Evaluate both **outcome** and **trajectory** (tool choice, args, order, no duplicate side effects, stability across repeated critical runs). Run critique/review in a fresh independent context. Emit redacted traces (`run_id`, `trace_id`, model/prompt/tool versions, latency, token/cost, stopping reason) and turn incidents into regression evals.

---

## Quick Commands
- `npm test` — runs all Node unit/regression tests (`tests/career-map.test.cjs`, `tests/groq.test.cjs`)
- `npm run typecheck` — runs `tsc --noEmit`
- `npm run sync:all` — runs `sync:resume`, `sync:certs` (`D:\Job Related\Certificate`), and `sync:brain` (`Portfolio/` → `app/data/generated-knowledge.ts`)
- `npm run build` — main release gate (runs `sync:all` in `prebuild`, then `next build`; there is no separate lint script)
- `npm run dev` / `npm run start` / `npm install`

## Repository Map (Single Next.js App Router App)
- **Pages & Shell:** `app/page.tsx` (main portfolio UI, modals, chat client), `app/personal/page.tsx`, `app/gear/page.tsx`, `app/layout.tsx` (theme bootstrap via `data-theme` + `localStorage`), `app/globals.css` (global visual system, `880px` mobile breakpoint).
- **API Routes:** `app/api/chat/route.ts` (Bop AI), `app/api/contact/route.ts`, `app/api/presence/route.ts`, `app/api/typing-prompt/route.ts`.
- **Core Modules & Data:** `app/components/CareerMap3D.tsx` + `app/data/metroManilaMapData.ts` (3D Career Graph ↔ Metro Manila Context Map); `app/lib/{bop-engine,vault-retrieval,groq,gemini,cerebras,chat-format,rate-limit}.ts`; `app/data/generated-{knowledge,certificates}.ts` + `app/data/certificates.overrides.json`.
- **Sync Scripts & Tests:** `scripts/sync-{resume,certificates,brain}.mjs`; `tests/{career-map,groq}.test.cjs`.

## Bop AI Contract (Easy to Break)
- **Persona & Voice:** Exposed as **Bop AI** with a **Crisp AI / Data Console** voice (analytical system identity, evidence-first, zero human small-talk or conversational filler, enforced via prompt + deterministic Voice-Guard in `app/lib/chat-format.ts`). Keep UI labels and API error copy consistent with **Bop AI**.
- **Dynamic Multi-API Routing:** Orchestrated by `runBopEngine()` (`app/lib/bop-engine.ts`) across configured keys: `portfolio`/`analysis` → `Gemini -> Groq -> Cerebras`; `quick` → `Groq -> Cerebras -> Gemini`; `technical` → `Groq -> Gemini -> Cerebras` (`GROQ_ROUTING=single` uses `GROQ_MODEL`, legacy default `llama-3.3-70b-versatile`; optional `GROQ_MODERATION=true`, default off).
- **Status Codes & No Canned Fallbacks:** `/api/chat` returns `503` when all provider keys are missing/empty, `502` when every configured provider fails upstream, `429` when rate-limited, and `500` on route runtime failure. Never add hardcoded fallback responses unless explicitly requested.
- **Knowledge Base & Hybrid Retrieval:** Compiled from `Portfolio/**/*.md` (`bop_ai: true`) into structured `VAULT_NOTES` (`app/data/generated-knowledge.ts`) by `scripts/sync-brain.mjs`, retrieved via BM25 + 1-hop `[[wikilink]]` expansion (`app/lib/vault-retrieval.ts`), and returned as deterministic `sources[]` pills. Keep `app/data/generated-knowledge.ts` and all transitive `route.ts` imports as pure relative `.ts` modules (no `.json` or `@/` imports) so `tests/groq.test.cjs` loads cleanly.

## Design System & Assets
- **Strict Visual Mandate:** Zero emojis or Memoji-style graphics anywhere in UI copy, buttons, chips, tags, labels, nav, or placeholders. Use clean, lightweight monochromatic vector SVGs (`1.8px` stroke, uniform viewBox, `currentColor`). Adhere to the bespoke **Data Analytics & Engineering Dashboard** aesthetic (no generic AI gradients or bloated metric cards).
- **Media Optimization (Vercel Free Tier):** Always use `preload="none"`, static poster frames, and `muted playsInline` on `<video>` elements.
- **Class Contracts & Rejected Patterns:** Read `Portfolio/07-Engineering/Design-System.md` before changing modal, mobile drawer, skills, contact deck, or projects layout classes.
- **Assets & Paths:** Runtime `/assets/...` URLs must exist under `public/assets/...` (root `assets/` is source-only, not web-served). Resume modal depends on `public/assets/resume.pdf`; project images live in `public/assets/images/projects/` (copy from `assets/` to `public/assets/` and wire the `image` field).

## Hard Invariants & Deployment (Never Break)
- **CareerMap3D Math & Mode:** Keep `app/components/CareerMap3D.tsx` unified across `viewMode: "graph" | "map"` (`"graph"` default) with active-use locking. Never pass unclamped rAF `dt` to `CatmullRomCurve3.getPointAt`; always use `computeFrameDeltaSeconds`, `getTrajectorySampleIndices`, and bounded `transitionDt`.
- **Location Privacy:** Public location metadata in UI cards, ARIA labels, `bop_ai: true` notes, and Bop AI responses must expose **Building Name + District** only (never exact street or floor numbers).
- **Secrets & Env Sync:** Never commit real API keys (`.env*` is gitignored); rotate exposed keys immediately. Always keep `.env.example` in sync with `.env` structure (keys only, no secret values).
- **Vercel Deployment & UI Verification:** Keep Node engine within `>=20.9.0 <25` (`package.json`); configure at least one of `GROQ_API_KEY`, `GEMINI_API_KEY`, or `CEREBRAS_API_KEY` in Vercel Preview/Production and redeploy after env changes. Run `npm run build` and a quick mobile pass (`<=880px`) after UI changes.
