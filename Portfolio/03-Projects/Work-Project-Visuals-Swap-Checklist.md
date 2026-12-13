---
type: checklist
scope: work
status: placeholder-active
bop_ai: false
---

# Work Project Visuals — Ready-to-Swap Checklist

The 3 **Work Projects** cards currently display AI-generated concept dashboard visuals (tagged with a `// shortcut:` comment in `app/page.tsx`). Keep `bop_ai: false` on this tracker so internal TODOs stay out of Bop AI's public knowledge base.

## 1. Pending Real Screenshots (16:9 Landscape, ~1600x900 or 1344x756)

- [ ] **Regional E-Commerce Data Automation (`proj-luxasia-automation`)**
  - **Target file:** `public/assets/images/projects/luxasia-ecommerce-automation.png`
  - **Capture:** Power BI marketplace dashboard and/or automated ETL workflow UI / validation console.
  - **Sanitize (NDA):** Mask brand-level revenue figures, internal workspace URLs, customer PII, and raw credentials.
- [ ] **Canister Product Demand Forecaster (`proj-forecasting`)**
  - **Target file:** `public/assets/images/projects/phoenix-demand-forecaster.png`
  - **Capture:** Regional sales/demand cluster heatmap + XGBoost 1D–3D forecast chart / Google Apps Script daily refresh tool.
  - **Sanitize (NDA):** Mask exact internal volume/revenue numbers, depot codes, and internal sheet/script URLs.
- [ ] **Engineering Reporting Automation (`proj-denso-reporting`)**
  - **Target file:** `public/assets/images/projects/denso-engineering-reporting.png`
  - **Capture:** Power BI operational/skills dashboard, Power Apps view, or Python/VBA + MySQL defect tracking tool UI.
  - **Sanitize (NDA):** Mask part numbers, customer/line identifiers, employee names on the skills dashboard, and internal DB hosts.

## 2. How to Swap When Ready

### Option A — Direct File Swap
1. Save each sanitized screenshot at `16:9` aspect ratio, overwriting the matching `.png` path under `public/assets/images/projects/`.
2. In `app/page.tsx` (`projectsData`):
   - Update each `imageLabel` to describe the real dashboard/tool (remove the `"Concept ..."` prefix).
   - Remove the `// shortcut:` comment above `proj-luxasia-automation`.
3. Update `status: placeholder-active` → `status: swapped` at the top of this note.

### Option B — Hand Off to Antigravity
1. Drop your raw or sanitized screenshots into `Portfolio/06-Inbox/` (or attach them directly in chat).
2. Ask Antigravity:
   > "Swap the work project visuals using `Work-Project-Visuals-Swap-Checklist`."

## 3. Post-Swap Verification
- [ ] `npm run typecheck`
- [ ] `npm test`
- [ ] `npm run build`
- [ ] Quick desktop + mobile (`<=880px`) visual check on the Work Projects cards and enlarged preview modal

Related: [[Projects-MOC]] | [[Work-Projects]] | [[Design-System]] | [[00-Home]]
