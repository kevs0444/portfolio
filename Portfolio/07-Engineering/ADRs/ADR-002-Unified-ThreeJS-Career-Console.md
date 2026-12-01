---
type: adr
status: accepted
date: 2026-11-27
bop_ai: false
---

# ADR-002: Unified Three.js 3D Career Console (`3D Career Graph` <-> `3D Context Map`)

## Context
We needed to present Mar Kevin's 5-stage career trajectory (`RTU Pasig` -> `Denso Ten` -> `Phoenix Petroleum` -> `LUXASIA` -> `Full-Time Target`) alongside real-world Metro Manila office locations (`RTU Pasig Campus`, `Hanston Square, Ortigas`, `Udenna Tower, BGC`, `Three/NEO, BGC`) inside `#career-graph` in a cohesive monochrome Data Analytics & Engineering Dashboard console, without WebGL context resets or location privacy leaks.

## Decision
- **Single Persistent Three.js Canvas (`CareerMap3D.tsx`)**: Unify both **`3D Career Graph`** (`morph = 0`, default initial view) and **`3D Context Map`** (`morph = 1`) inside one persistent Three.js `WebGLRenderer` + `OrbitControls` scene built on a shared beveled architectural slab.
- **Smooth Graph <-> Map Morphing (`metroManilaMapData.ts`)**:
  - In `3D Career Graph` mode, display 5 ascending monochrome architectural pillars (`CAREER_GRAPH_STAGES`, including the procedural diagonal-stripe `05 TARGET ROLE` column), floating projected photo cards (`.career-3d-photo-pin`), plinth grid lines, and a 5-stage trajectory arc.
  - When switching to `3D Context Map`, smoothly glide the 4 real-world pillars from their graph row to their exact Metro Manila coordinates (preserving the ~1.19 slab-unit / ~560 m multi-block BGC gap between **Udenna Tower** and **Three/NEO**), fade out the 5th Target column, and reveal rivers, dot-matrix terrain, roads, and skyline massings.
- **Interaction & Lock Contracts**: Provide full `OrbitControls`, raycasted hover pillar elevation (`hoverLiftY`), rich Experience Hover Popover, live right-side Inspector `HOVER PREVIEW`, and pointer/focus/hover active-use locking in `app/page.tsx` so idle auto-switching pauses during active user exploration.

## Consequences
- Bounded delta helpers (`computeFrameDeltaSeconds`, `getTrajectorySampleIndices`, and `transitionDt` in `tick`) prevent negative-index `CatmullRomCurve3` VSync crashes and low-FPS software-WebGL transition stalls.
- Public copy across UI overlays, ARIA labels, `bop_ai: true` Obsidian notes, and `app/api/chat/route.ts` is restricted to **Building Name + District** only (never exact street or floor numbers), verified automatically by `tests/career-map.test.cjs`.
- Keep `[[00-Home]]` and `[[Architecture-Overview]]` synchronized whenever future milestones or Three.js layers are added.

Related: [[00-Home]] | [[Architecture-Overview]] | [[Experience-MOC]]
