# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Platform Superadmins operating the **Personal Finance Tracking** multi-user platform (serving everyday personal finance spenders across Malaysia and Southeast Asia, with primary base currency `MYR` and travel corridors including `SGD`, `JPY`, `THB`, and `USD`). Superadmins open this web console on desktop or tablet during daily operations and monthly reviews to track user growth, monitor anonymized platform spending and savings health, and verify that Daily Spending and Travel/Event Groups stay healthy and cleanly separated.

## Product Purpose

The **Personal Finance Tracking Superadmin Dashboard** (`personal_finance_tracking_dashboard`) is the internal web analytics console for monitoring platform-wide adoption, spending behavior, and feature health without intruding on individual users' private financial records.

It brings four core analytics views together in one privacy-first operations workspace:

1. **User Growth & Cohort Activity**: Track total registered users, monthly active users (MAU), new sign-ups, retention, locale split (`en` / `zh`), theme split, and home currency distribution.
2. **Daily vs. Travel Group Volume Separation**: Compare aggregated Everyday Daily Spending (`usage_mode = 'DAILY'`) independently from isolated Travel & Special-Situation Group volume (`usage_mode = 'GROUP'`, Personal vs. Shared invite-code groups) and foreign-currency FX volume (`SGD`, `JPY`, `THB`, `USD` -> `MYR`) so neither ledger ever contaminates the other.
3. **Category Trends & Custom Adoption**: Monitor aggregated spending share, transaction volume, and month-over-month shift across system default categories (`Food & Beverage`, `Item`, `Game`, `Network Fee`, `Transport`, `Bills`, `Other`) versus user-created custom categories.
4. **Payment Method Mix (Selection-Only)**: Analyze how expenses are tagged across system default payment methods (`Cash`, `TNG`, `Debit Card`, `Credit Card`, `Other`) and custom user methods—strictly as payment tags with zero wallet balance or transfer reporting.

Success means a Superadmin can read platform health in seconds, slice metrics by month/date range, region/currency, or scope (`Daily` vs. `Travel Groups`), compare category and payment trends across cohorts, and export or audit aggregate summaries while guaranteeing zero exposure of individual users' private notes, salaries, or personal ledgers.

## Positioning

A **privacy-first financial platform observatory**: instead of an invasive back-office ledger that exposes private user transactions or conflates travel budgets with daily cost of living, the Superadmin Dashboard surfaces only anonymized, cohort-aggregated intelligence while preserving the platform's strict **Daily vs. Travel Group** and **selection-only payment tag** invariants.

## Operating Context

- Primary usage on desktop monitors (`1280px–1920px`) during morning health checks, weekly product reviews, and end-of-month executive reporting, with responsive adaptation for tablets (`768px–1279px`) and narrow screens (`< 768px`).
- Supports **Light (Day)** and **Dark** modes as first-class themes and runtime switching between **English (`en`)** and **Simplified Chinese (`zh`)**, matching the mobile app's bilingual environment.
- Designed to consume future Spring Boot REST endpoints (`/api/v1/admin/analytics/...`) via React Query; initially powered by a realistic, deterministic synthetic dataset reflecting Malaysian/SEA multi-currency usage so every filter, chart, drill-down, empty state, and error state is fully interactive today.

## Capabilities and Constraints

- **Confirmed Scope (Phase 1 Dashboard)**: Platform Overview & Analytics covering user growth & retention, Daily vs. Travel Group volume & FX corridors, Category spending & custom-category adoption trends, and Payment Method selection-tag mix, with period selector, scope/currency filters, interactive comparisons, and privacy-safe aggregate CSV/JSON export.
- **Privacy-First Boundary (Binding)**: Superadmins view **aggregated/anonymized analytics and platform metadata only**. Raw personal expense notes, individual user receipts, and individual monthly revenue figures must **never** be displayed or queried on this surface.
- **Domain Invariants (Binding)**:
  - **No wallet/bank balances and no transfers**: Payment methods are strictly selection tags; never display account balances, net worth wallets, or transfer volume.
  - **Strict Daily vs. Travel Group separation**: Daily spending (`DAILY`) and Travel/Event Groups (`GROUP`) must never be summed into a blended "personal spending" metric; always visualize and label them as separate domains.
  - **Multi-currency transparency**: Normalize cross-currency aggregates explicitly into `MYR` (reporting currency) while surfacing original travel currency corridors (`SGD`, `JPY`, `THB`, `USD`).
- **Technical Stack**: Existing React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + shadcn/ui (`@base-ui/react`) + Lucide + Recharts + TanStack Query + React Router + Sonner in `personal_finance_tracking_dashboard/`.
- **Explicitly Deferred / Out of Current Scope**: Direct user account suspension/session revocation, CRUD editing of system defaults, live FX override tables, individual group moderation, and individual user support drill-down (not selected for this phase; may be added in later admin phases).

## Brand Commitments

- Uses a dedicated modern desktop SaaS visual system (**Obsidian Rail Studio**) tailored for web operations—deep charcoal-slate navigation rail paired with a bright, airy studio workspace, clean elevated white cards, smooth area and donut visualizations, and calm human product copy (distinct from the mobile app's pocket-ledger styling while preserving the platform's strict financial invariants).
- Explicitly avoids cluttered retro wireframe tables, neon/glassmorphism gimmicks, and robotic developer jargon.

## Evidence on Hand

- Repository product scope & architecture: `docs/product/scope.md`, `docs/architecture/react-structure.md`, `docs/specs/database-schema.md`, `docs/specs/api-contract.md`.
- Established sibling mobile app design system: `DESIGN.md`, `.impeccable/design.json`, `personal_finance_tracking_mobile/lib/core/theme/app_colors.dart`.
- Canonical system categories, payment methods, and currency corridors: `personal_finance_tracking_mobile/lib/core/state/finance_ui_provider.dart` (7 system categories: `Food & Beverage`, `Item`, `Game`, `Network Fee`, `Transport`, `Bills`, `Other`; 5 system payment methods: `Cash`, `TNG`, `Debit Card`, `Credit Card`, `Other`; currencies `MYR`, `SGD`, `JPY`, `THB`, `USD`).
- Backend Spring Boot admin endpoints are not yet implemented (`personal_finance_tracking_be` is currently scaffolded only); all displayed figures in this phase must be clearly labeled as synthetic preview data and structured behind clean API/query adapters ready for Spring Boot integration.

## Product Principles

1. **Aggregate clarity, zero surveillance**: Answer platform-level product and operational questions with anonymized cohort metrics while making privacy boundaries explicit in the UI.
2. **Two ledgers stay two worlds**: Mirror the mobile product's separation—Daily Spending analytics and Travel/Event Group + FX analytics always read as distinct, non-blended planes.
3. **Tabular discipline at executive density**: Every count, MYR volume, percentage delta, savings rate, and FX share aligns in tabular numerals with transparent baseline periods and sample denominators.
4. **First-class bilingual and dual-theme operations**: Light/Dark switching and English/Simplified Chinese (`en`/`zh`) copy parity work cleanly across every chart legend, filter, table header, tooltip, and empty state.

## Accessibility & Inclusion

- WCAG 2.1 AA contrast across both Light (Obsidian Slate Rail / Studio White) and Dark (Deep Midnight Rail / Slate Canvas) themes, including chart series and tooltips.
- Full keyboard navigation, visible focus rings, screen-reader labels for data visualizations and tables, and bilingual `en` / `zh` text resilience without truncation or overlap.
- Tabular numeric alignment (`tabular-nums`) across all KPIs, deltas, axes, and table columns.
