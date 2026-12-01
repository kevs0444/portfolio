---
type: adr
status: accepted
date: 2026-12-02
bop_ai: false
---

# ADR-003: Zero-Tailwind Shadcn-Style Monochrome Primitives & Real-Async Skeleton Loading

## Context
We wanted to modernize the portfolio UI (`/` and `/personal`) with a crisp shadcn/ui New York monochrome aesthetic, native top-layer dialogs, and skeleton loading states without risking CSS cascade regressions against the existing 5,658-line `app/globals.css` or violating `Design-System.md` layout contracts.

## Decision
- **Custom Zero-Tailwind Primitive Layer (`app/components/ui/` + `app/styles/ui-primitives.css`)**: Implement reusable `Button`, `Badge`, `Card`, `Separator`, `Dialog`, `Skeleton`, `SkeletonText`, and `SkeletonImage` primitives mapped directly onto `globals.css` dark/light CSS variables rather than introducing Tailwind CSS v4 alongside custom CSS.
- **Native `<dialog>` Top-Layer Modals (`app/components/ui/Dialog.tsx`)**: Upgrade Resume and Image/Certificate preview modals from `<div role="dialog">` to native `<dialog>` with `showModal()`, `overscroll-behavior: contain` on `:modal` and `::backdrop`, `@starting-style` + `transition-behavior: allow-discrete` animations, and progressive light-dismiss (`closedby="any"` + `pointerdown`/`pointerup` fallback) and exit (`data-closing` + `getAnimations()`) fallbacks.
- **Real-Async-Boundary Skeleton Loading Only**: Render skeletons strictly at genuine asynchronous boundaries (zero artificial mount delays):
  - Route skeletons (`app/loading.tsx`, `app/personal/loading.tsx`)
  - `CareerMap3D` dynamic import (`app/components/CareerMapSkeleton.tsx`)
  - Async media (`SkeletonImage` on project cards, deliverables, certifications rail, gear/social previews, and modal previews)
  - Bop AI `/api/chat` thinking state (`SkeletonText`) and `LiveVisitors` `/api/presence` connecting state
  - Gate shimmer travel inside `@media (prefers-reduced-motion: no-preference)` with `@media (forced-colors: active)` support.

## Consequences
- Zero new runtime npm dependencies and zero Tailwind cascade conflicts with `app/globals.css`.
- Regression invariants are enforced automatically by `tests/ui-primitives.test.cjs` (`cn`, zero emojis, reduced-motion gating, dialog scroll containment, and native `<dialog>` fallbacks).
- Future UI components should reuse `app/components/ui/` primitives and follow `[[Design-System]]` rules.

Related: [[00-Home]] | [[Design-System]] | [[Architecture-Overview]]