---
type: engineering
bop_ai: false
---

# Design System Rules

- **Strict Aesthetic:** Bespoke **Data Analytics & Engineering Dashboard** visual language (dense, purposeful typography, telemetry dots, terminal aesthetic, and structured consoles).
- **Zero Emojis / Memojis:** Never use emojis or Memoji-style graphics in UI buttons, chips, tags, labels, navigation, or placeholders.
- **Minimalist Vector SVGs Only:** Use `1.8px` stroke width and uniform bounding boxes. Keep sidebar and KPI UI chrome monochromatic at rest (tinting on hover), and use clean, restrained brand colors on Tech Stack (`data-tech`), Certification provider marks (`data-issuer`), and Contact channel (`data-channel`) icons on neutral card surfaces.
- **Natural Color & Restrained Signal Palette:** Keep photography and logos in natural color by default (no global `img { filter: grayscale(...) }` override). Keep 95% of surfaces, borders, and primary CTAs crisp editorial monochrome (no cyan/purple AI-slop gradients or neon glows); reserve emerald (`--accent-emerald`) for live status dots and efficiency/impact pills, and refined cobalt (`--accent`) for subtle telemetry tags, meters, and hover states.
- **Media Optimization (Vercel Free Tier):** Always use `preload="none"` on `<video>` tags, static poster frames, and `muted playsInline`.
- **Desktop Layout Scale (`>=881px`):** Root font scale `83.5%` (`16px` preserved on `<=880px`), `200px` desktop sidebar (`76px` collapsed), and a `920px` centered `.page-content` column across `/`, `/personal`, and `/gear`.
- **Certifications Grid:** Domain-grouped 4-column tilted-card grid (`cert-groups`, `cert-grid`, `cert-tile`) with subtle alternating rotation (flat on `<=520px` and `prefers-reduced-motion` using `:nth-child(n)` specificity), faithful official provider vector marks (e.g., DataCamp isometric `dc`, Cisco 9-bar bridge), card click opening the Certificate Preview `Dialog` modal, and a sibling `‹ VERIFY ›` link opening the source verification URL. Always keep inner padding (`~0.6rem`) inside circular `border-radius: 50%; overflow: hidden` logo badges so emblem text is never clipped; the Data Engineering Pilipinas / DataCamp Scholar card stays below the grid.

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
