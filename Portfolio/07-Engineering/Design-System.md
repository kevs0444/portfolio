---
type: engineering
bop_ai: false
---

# Design System Rules

- **Strict Aesthetic:** Bespoke **Data Analytics & Engineering Dashboard** visual language (dense, purposeful typography, telemetry dots, terminal aesthetic, and structured consoles).
- **Zero Emojis / Memojis:** Never use emojis or Memoji-style graphics in UI buttons, chips, tags, labels, navigation, or placeholders.
- **Minimalist Vector SVGs Only:** Use `1.8px` stroke width, uniform bounding boxes, and monochromatic `currentColor` styling.
- **Media Optimization (Vercel Free Tier):** Always use `preload="none"` on `<video>` tags, static poster frames, and `muted playsInline`.
- **Certifications Rail:** Horizontal snap-scroll rail with `Prev`/`Next` SVG chevrons, subtle edge fade, and tabular-nums counter (`01 / 06`).

## Layout & Class Contracts (`app/page.tsx` ↔ `app/globals.css`)
- **Navigation (`880px` breakpoint):** Desktop keeps the sticky pill nav; mobile uses a burger toggle + slide-in drawer (`mobileMenuOpen` state, `.burger-toggle`, `.mobile-drawer`, `.mobile-drawer__panel`, `.mobile-drawer__links`, `.mobile-drawer__actions`).
- **Modals & Skills:** Keep `preview-modal`, `clip-frame`, `skills-showcase`, `skills-aside`, and `skill-card` synchronized between `app/page.tsx` and `app/globals.css`.
- **Contact Section:** Asymmetric 2-column `contact-deck` pairing `contact-dossier` (Resume card + Direct Directory) with `contact-console` (interactive topic chips with minimal vector icons).
- **Rejected Pattern — Projects Horizontal Sticky Scroll:** Previously proposed and intentionally rejected; maintain the standard vertical stack for projects.

## Shadcn-Style Primitives & Skeleton Loading (`app/components/ui/` ↔ `app/styles/ui-primitives.css`)
- **Zero-Tailwind Monochrome Layer:** Custom shadcn/ui New York monochrome primitives (`Button`, `Badge`, `Card`, `Separator`, `Dialog`, `Skeleton`, `SkeletonText`, `SkeletonImage`) built directly on `globals.css` dark/light CSS variables (`--ui-radius-*`, `--ui-border`, `--ui-ring`, `--ui-skeleton-*`) without Tailwind cascade conflicts.
- **Native Top-Layer Modals (`Dialog`):** Resume and image/certificate preview modals render in a native `<dialog>` via `showModal()` (no redundant `role="dialog"` or `aria-modal`), with `overscroll-behavior: contain` on `:modal` and `::backdrop`, `@starting-style` + `transition-behavior: allow-discrete` entry/exit, and feature-detected `closedBy` / `data-closing` fallbacks for Safari and Firefox.
- **Real-Async-Boundary Skeletons (No Fake Delays):**
  - Route transitions: `app/loading.tsx` and `app/personal/loading.tsx`.
  - Dynamic 3D scene: `app/components/CareerMapSkeleton.tsx` while `CareerMap3D` loads.
  - Async media: `SkeletonImage` shimmer backdrop fading out on `onLoad` (immediately resolved for cached images).
  - Live data: `Bop AI` structured `SkeletonText` response placeholder while `/api/chat` is pending, and `LiveVisitors` inline skeleton while `/api/presence` connects.
  - Motion safety: Skeleton shimmer (`transform: translateX`) runs only inside `@media (prefers-reduced-motion: no-preference)`, with `@media (forced-colors: active)` border fallbacks.

Related: [[00-Home]] | [[Architecture-Overview]] | [[Obsidian-Antigravity-Setup]] | [[ADR-003-Shadcn-UI-Primitives-and-Skeleton-Loading]]
