---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Superadmin Analytics Surface Brief — Personal Finance Tracking (Obsidian Rail Studio)

- **Scope**: Privacy-first Superadmin Platform Overview & Analytics web console (`personal_finance_tracking_dashboard`) covering 5 operational views: Overview, User Growth, Daily vs. Travel, Categories, and Payment Methods, plus an interactive `Ctrl K` quick-jump search palette. Supports Light/Dark mode, English (`en`) / Simplified Chinese (`zh`), month stepping (`Jul–Dec 2026`), reporting currency (`MYR`/`SGD`/`USD`), scope switching, and privacy-safe CSV/JSON export.
- **Mode**: Operate
- **Audience**: Platform Superadmins monitoring multi-user growth, spending health, and Daily vs. Travel separation on desktop (`1280px–1920px`) with tablet/mobile responsiveness.
- **Job**: Read platform KPIs at a glance, compare non-blended Daily vs. Travel volume trends, inspect category share and FX corridors, jump across views via search or sidebar, and export anonymized summary reports without exposing private user data.
- **Proof**: Deterministic multi-month Malaysian/SEA anonymized telemetry clearly marked as sample data, backed by Spring Boot-ready TanStack Query adapters (`/api/v1/admin/analytics/...`).
- **Constraints**: Privacy-first aggregated metrics only; strict Daily vs. Travel separation (zero blended volume sums); selection-only payment tags (no wallet balances or transfers); modern Figma-grade clarity without AI/developer jargon; WCAG AA contrast in Light and Dark modes; bilingual `en`/`zh` parity; strict `tabular-nums`.

## Direction contract

- **THESIS:** **Obsidian Rail Studio** pairs a confident deep-charcoal navigation rail with an airy, high-clarity studio canvas of individually breathing elevated cards and smooth area/donut charts, replacing the earlier rigid beige/pastel-blue ledger feel with modern fintech SaaS poise.
- **OWN-WORLD:** Deep obsidian slate left rail (`#0F172A` Light / `#090D16` Dark) with translucent active states and a Royal Blue brand crest (`#2563EB`), crisp cool-white studio workspace (`#F8FAFC` / `#0B1120`), spacious elevated cards (`#FFFFFF` / `#111827`, `16px` radius, `1px` `#E2E8F0` / `#1E293B` borders, whisper shadow), Royal Blue (`#2563EB` / `#60A5FA`) daily data, Fresh Emerald (`#059669` / `#34D399`) savings and growth, Warm Amber (`#D97706` / `#FBBF24`) isolated travel and FX, Soft Violet (`#7C3AED` / `#A78BFA`) custom adoption, and Geist Variable typography with strict tabular figures.
- **STORY:** Opening the console immediately grounds the Superadmin with four clean KPI cards, a smooth dual-series area trend and interactive category donut ring, side-by-side FX corridor and payment-tag cards, one-click scope isolation (`All Separated` / `Daily Only` / `Travel Groups`), and `Ctrl K` instant search across metrics and views.
- **FIRST VIEWPORT:** Fixed `248px` deep obsidian left sidebar (brand crest, 5 clean icon nav links, compact emerald aggregated-data badge, Superadmin profile with Light/Dark and EN/中文 toggles) beside a `68px` crisp header bar (`Ctrl K` command search, month pill, currency pill, Export CSV/JSON); immediately beneath sits the `Platform Overview` title row with segmented scope pills, 4 spaced rounded KPI cards with tinted icon tiles, an 8/4 split pairing the smooth gradient Daily vs. Travel Area Chart with the interactive Daily Category Donut chart, and two balanced FX Corridors & Payment Methods cards below.
- **FORM:** Obsidian Rail Studio (replacement world, candidate #5 assigned in the operate direction roll; raised by design-annual 12-column rhythm, star-atlas proportional ranking clarity, and exposure-record tonal surface layering), seed:b9fa99d2cd9fc741.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
