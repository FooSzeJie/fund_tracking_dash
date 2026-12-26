---
name: Personal Finance Tracking Superadmin — Obsidian Rail Studio
description: Desktop SaaS analytics design system pairing a committed Obsidian Slate navigation rail with a crisp Studio Canvas, whisper-elevated cards, strict Royal Blue vs. Warm Amber Daily/Travel encoding, and tabular Geist Variable typography.
colors:
  obsidian-rail: "#0F172A"
  rail-muted-ink: "#94A3B8"
  studio-canvas: "#F8FAFC"
  studio-card: "#FFFFFF"
  studio-well: "#F1F5F9"
  hairline-slate: "#E2E8F0"
  control-slate: "#CBD5E1"
  ink-muted: "#475569"
  slate-other: "#64748B"
  royal-blue: "#2563EB"
  royal-blue-deep: "#1D4ED8"
  royal-blue-soft: "#EFF6FF"
  fx-ice-border: "#BFDBFE"
  emerald-savings: "#059669"
  emerald-savings-ink: "#047857"
  emerald-savings-soft: "#ECFDF5"
  emerald-chart: "#10B981"
  amber-travel: "#D97706"
  amber-travel-ink: "#B45309"
  amber-travel-soft: "#FFFBEB"
  amber-chart: "#F59E0B"
  soft-violet: "#7C3AED"
  soft-violet-wash: "#F5F3FF"
  violet-chart: "#8B5CF6"
  crimson-alert: "#E11D48"
  crimson-alert-soft: "#FFF1F2"
  dark-obsidian-rail: "#070B14"
  dark-studio-canvas: "#0B1120"
  dark-studio-card: "#111827"
  dark-studio-popover: "#161F32"
  dark-studio-well: "#1E293B"
  dark-control-slate: "#334155"
  dark-royal-blue: "#3B82F6"
  dark-royal-blue-ink: "#93C5FD"
  dark-daily-sky: "#60A5FA"
  dark-emerald-savings: "#34D399"
  dark-emerald-ink: "#6EE7B7"
  dark-amber-travel: "#FBBF24"
  dark-amber-ink: "#FDE68A"
  dark-soft-violet: "#A78BFA"
  dark-crimson-alert: "#FB7185"
typography:
  kpi-figure:
    fontFamily: "Geist Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
    fontFeature: "tnum"
  page-title:
    fontFamily: "Geist Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  section-title:
    fontFamily: "Geist Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "15px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  nav-label:
    fontFamily: "Geist Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "13.5px"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Geist Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.45
  control-label:
    fontFamily: "Geist Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.4
    fontFeature: "tnum"
  micro-badge:
    fontFamily: "Geist Variable, Inter, -apple-system, BlinkMacSystemFont, Segoe UI, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.3
    fontFeature: "tnum"
rounded:
  xs: "6px"
  sm: "8px"
  control: "10px"
  md: "12px"
  card: "16px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  card-gap: "16px"
  card-pad: "20px"
  page-x: "32px"
components:
  rail-nav-item:
    textColor: "{colors.rail-muted-ink}"
    typography: "{typography.nav-label}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
  rail-nav-item-active:
    backgroundColor: "rgba(255, 255, 255, 0.13)"
    textColor: "{colors.studio-card}"
    typography: "{typography.nav-label}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
  button-primary:
    backgroundColor: "{colors.obsidian-rail}"
    textColor: "{colors.studio-card}"
    typography: "{typography.control-label}"
    rounded: "{rounded.control}"
    height: "36px"
    padding: "0 14px"
  button-secondary:
    backgroundColor: "{colors.studio-card}"
    textColor: "{colors.obsidian-rail}"
    typography: "{typography.control-label}"
    rounded: "{rounded.control}"
    height: "36px"
    padding: "0 12px"
  studio-card:
    backgroundColor: "{colors.studio-card}"
    textColor: "{colors.obsidian-rail}"
    rounded: "{rounded.card}"
    padding: "20px"
  scope-switcher-tray:
    backgroundColor: "{colors.studio-well}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.md}"
    padding: "4px"
  scope-switcher-tab-active:
    backgroundColor: "{colors.studio-card}"
    textColor: "{colors.obsidian-rail}"
    typography: "{typography.control-label}"
    rounded: "{rounded.sm}"
    padding: "6px 12px"
  command-search-trigger:
    backgroundColor: "{colors.studio-well}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.control-label}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 12px"
  privacy-status-badge:
    backgroundColor: "rgba(16, 185, 129, 0.12)"
    textColor: "{colors.dark-emerald-ink}"
    typography: "{typography.micro-badge}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
  delta-pill-savings:
    backgroundColor: "{colors.emerald-savings-soft}"
    textColor: "{colors.emerald-savings-ink}"
    typography: "{typography.micro-badge}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  delta-pill-travel:
    backgroundColor: "{colors.amber-travel-soft}"
    textColor: "{colors.amber-travel-ink}"
    typography: "{typography.micro-badge}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
---

# Design System: Personal Finance Tracking Superadmin — Obsidian Rail Studio

## Overview

**Creative North Star: "Obsidian Rail Studio"**

Obsidian Rail Studio anchors the desktop analytics console with a permanently dark, low-glare Obsidian Slate navigation rail (`#0F172A` in Light Mode, `#070B14` in Dark Mode) paired against an open, calm Studio Canvas (`#F8FAFC` Light, `#0B1120` Dark). Rather than crowding operational telemetry into boxed wireframes or washing screens in tinted chrome, every metric, smooth area chart, donut ring, and ranking table breathes inside a crisp Studio Card (`#FFFFFF` / `#111827`) bordered by a quiet 1px hairline and a barely perceptible elevation shadow.

Color carries strict analytical discipline across both Light and Dark themes: Royal Blue (`#2563EB` / `#3B82F6` / `#60A5FA`) governs Daily volume, brand crests, FX corridors, and focus states; Fresh Emerald (`#059669` / `#10B981` / `#34D399`) marks savings health, positive growth, and privacy posture; Warm Amber (`#D97706` / `#F59E0B` / `#FBBF24`) isolates Travel & Event Group data; Soft Violet (`#7C3AED` / `#8B5CF6` / `#A78BFA`) highlights custom user adoption; and Crimson (`#E11D48` / `#FB7185`) stays strictly reserved for destructive states, error recovery, and over-budget indicators. Confirmed visual rejections are binding: no warm-cream serif editorial templates, no glassmorphism or backdrop blur, no glowing dark-mode neon gradients, no blended Daily + Travel volume charts, and no nested bordered cards.

**Key Characteristics:**
- Committed Obsidian Slate left navigation rail (`248px` desktop, `264px` slide-over drawer) with translucent hover/active surfaces, a Royal Blue brand crest, an emerald aggregated-only privacy badge, and inline Light/Dark and EN/中文 toggles.
- Airy cool-slate Studio Canvas holding independently framed `16px`-radius Studio Cards separated by `16px` grid gutters and `1px` hairlines.
- Strict Royal Blue versus Warm Amber visual encoding keeping Everyday Daily Spending and Travel & Event Groups permanently unblended across charts, tables, and payment-tag rows.
- Single geometric sans stack (`Geist Variable` with CJK fallbacks) paired with mandatory `tabular-nums` across every KPI, delta pill, axis tick, locked FX rate, and percentage column.
- First-class Light and Dark token parity engineered to WCAG 2.1 AA contrast with full English and Simplified Chinese layout resilience.

## Colors

A disciplined analytical palette where neutral studio architecture stays quiet so semantic accent hues communicate ledger domain, financial direction, and adoption origin at a glance.

### Primary
- **Obsidian Rail** (`#0F172A` Light / `#070B14` Dark): Committed left navigation rail background in both themes; also serves as primary headline/body ink and the Light Mode primary export CTA (`--primary`).
- **Royal Blue & Deep Royal** (`#2563EB` Light brand/FX/`--chart-1`, `#1D4ED8` brand-ink & crest gradient end, `#EFF6FF` soft wash, `#BFDBFE` FX border; Dark `#3B82F6` brand, `#93C5FD` brand-ink, `#60A5FA` Daily chart/FX/focus ring): Brand crest, primary Daily Spending trajectory series, FX corridor links, focus rings, text selection highlight, and Dark Mode primary CTA.

### Secondary
- **Fresh Emerald** (`#059669` savings icon, `#047857` ink, `#ECFDF5` soft wash, `#10B981` `--chart-3`; Dark `#34D399` savings/chart, `#6EE7B7` ink): Median savings rate, positive MoM growth pills, new-user bars, D7 retention lines, and the rail's anonymized-data privacy badge.
- **Warm Amber** (`#D97706` travel icon, `#B45309` ink, `#FFFBEB` soft wash, `#F59E0B` `--chart-2`; Dark `#FBBF24` travel/chart, `#FDE68A` ink): Isolated Travel & Event Group volume series, travel payment-tag tracks, shared-group metrics, and travel MoM badges.

### Tertiary & Semantics
- **Soft Violet** (`#7C3AED` accent, `#F5F3FF` soft wash, `#8B5CF6` `--chart-4`; Dark `#A78BFA`): Custom-created category and payment-method origin pills, Daily volume KPI icon tile, high-velocity category bars (`>= +15%` MoM), D90 retention lines, and theme-mix progress bars.
- **Crimson Alert** (`#E11D48` icon/ink, `#FFF1F2` soft wash; Dark `#FB7185`): Destructive states, fetch-error alert tiles, and over-budget trip rate pills.
- **Slate Other** (`#64748B` Light / `#94A3B8` Dark): Fifth chart bucket ("Other" donut slice) and subdued negative/neutral MoM bars.

### Neutral
- **Studio Canvas** (`#F8FAFC` Light / `#0B1120` Dark): Main workspace background behind cards; `#F8FAFC` also serves as primary foreground ink on the Obsidian Rail and in Dark Mode.
- **Studio Card & Popover** (`#FFFFFF` Light; Dark `#111827` card, `#161F32` popover): Primary container surface for KPI cards, chart panels, data tables, top header bar, and elevated tooltips.
- **Studio Well** (`#F1F5F9` Light / `#1E293B` Dark): Tonal inset trays for segmented scope switchers, command search triggers, progress bar tracks, table header bands (`40%` tint), and neutral origin badges.
- **Hairline Slate & Control Slate** (`#E2E8F0` / `#CBD5E1` Light; `#1E293B` / `#334155` Dark): 1px structural borders, table row dividers, dashed chart gridlines, and interactive input/select strokes.
- **Muted Ink & Rail Muted Ink** (`#475569` Light canvas metadata; `#94A3B8` Obsidian Rail inactive items and Dark canvas metadata): Secondary subtitles, table headers, chart axis labels, and inactive navigation controls.

### Named Rules
- **The Obsidian Anchor Rule.** The left navigation rail stays deep Obsidian (`#0F172A` Light / `#070B14` Dark) in every appearance mode, relying on crisp white active labels over translucent white surfaces (`rgba(255, 255, 255, 0.13)`) and slate-muted inactive items (`#94A3B8`) so navigation weight never competes with charts on the workspace canvas.
- **The Two-Ledger Color Rule.** Everyday Daily Spending (`DAILY`) claims Royal Blue (`#2563EB` / `#60A5FA`) and isolated Travel & Event Groups (`GROUP`) claim Warm Amber (`#D97706` / `#F59E0B` / `#FBBF24`); never blend both ledgers into one stacked sum, single bar, or shared color series.

## Typography

**Display, Body & Tabular-Numeric Stack:** `Geist Variable` with fallback chain `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`. A single crisp geometric grotesk keeps executive figures tight and legible while preserving balanced proportions across English and Simplified Chinese labels without font switching jitter.

### Hierarchy
- **KPI Figure** (`700`, `26px` desktop / `20px` mobile, line-height `1.15`, tracking `-0.025em`, `tabular-nums`): Primary metric readouts inside the 4-card KPI ribbon and Growth summary cards.
- **Page Title** (`700`, `22px`, line-height `1.25`, tracking `-0.025em`): Route-level headings (`Platform Overview`, `User Growth & Retention`, `Daily vs. Travel Groups`, `Category Trends`, `Payment Methods`).
- **Section Title** (`700`, `15px`, line-height `1.3`, tracking `-0.02em`): Studio Card titles, brand wordmark (`15px`), and modal headers.
- **Nav Label** (`500` inactive / `600` active, `13.5px`, line-height `1.35`): Primary destination links inside the Obsidian navigation rail.
- **Body** (`500`, `13px`, line-height `1.45`): Page subtitles, corridor and payment row titles, and explanatory banners (`12px–13px`, max-width `60ch–82ch`).
- **Control & Table Label** (`600`, `12px`, line-height `1.4`, `tabular-nums`): Header buttons, month stepper, currency selector, chart tabs, inline series legends, table column headers, and numeric data cells.
- **Micro Badge** (`600`, `11px–11.5px`, line-height `1.3`, `tabular-nums`): KPI delta pills, sample-data tags, origin badges (`System` / `Custom`), privacy pill copy, and `Ctrl K` / `ESC` keycaps.

### Named Rules
- **The Tabular Precision Rule.** Every monetary total, MoM delta pill, savings percentage, cohort count, locked FX rate, chart tooltip value, and table numeric column applies `font-variant-numeric: tabular-nums` with right alignment in tables so decimals and currency codes align cleanly across `MYR`, `SGD`, and `USD`.

## Layout

- **Desktop (`>= 1024px` `lg` and `>= 1280px` `xl`):** Fixed `248px` sticky Obsidian navigation rail beside a flexible main studio column; sticky `64px` utility header and scrollable main canvas centered inside `max-width: 1440px` with `32px` horizontal padding (`px-8`) and `24px` vertical padding (`py-6`).
- **Tablet & Mobile (`< 1024px`):** Left rail collapses into a `264px` slide-over dialog drawer (`rgba(2, 6, 23, 0.55)` scrim) triggered from a `36px` square menu button in the header; main canvas reduces horizontal padding to `16px` (`px-4`), KPI ribbon pairs into a 2-column grid (`gap-3`), and multi-column chart splits stack vertically.
- **Analytics Grid System:** Major vertical sections stack with a `20px` gap (`gap-5`), card grids use `16px` gutters (`gap-4`), KPI ribbons run 2-to-4 columns (`grid-cols-2 xl:grid-cols-4`), the Overview main analytics row uses an asymmetric `7/5` 12-column split (`xl:col-span-7` Dual Volume Area Chart + `xl:col-span-5` Category Donut), Payment Mix uses an `8/4` split, and bottom summary panels use equal 2-column rows (`lg:grid-cols-2`).
- **Breakpoints:** `sm: 640px`, `md: 768px`, `lg: 1024px` (persistent rail activates), `xl: 1280px` (4-column KPIs and asymmetric 12-column analytics splits activate), `max-canvas: 1440px`.

## Elevation & Depth

Obsidian Rail Studio uses **crisp 1px hairlines paired with whisper-light surface elevation**—enough subtle separation to lift white cards cleanly off `#F8FAFC` without murky halos, glass blur, or neon dark-mode glow.

- **Shadow Vocabulary:**
  - `studio-card-light` (`0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02)`): Default resting lift on all `.studio-card` containers in Light Mode.
  - `studio-card-dark` (`0 1px 2px rgba(0, 0, 0, 0.35)`): Quiet grounding edge on `.studio-card` containers in Dark Mode over `#0B1120`.
  - `tab-active` (`0 1px 2px rgba(15, 23, 42, 0.05)`): Subtle crisp lift on the selected pill inside segmented scope and chart tab trays.
  - `popover-float` (`0 4px 12px rgba(15, 23, 42, 0.08), 0 2px 4px rgba(15, 23, 42, 0.04)`): Floating Recharts hover tooltips (`bg-popover`).
  - `dialog-modal` (`0 20px 25px -5px rgba(15, 23, 42, 0.14), 0 8px 10px -6px rgba(15, 23, 42, 0.08)`): Elevated `Ctrl K` quick-search command palette over a `50%` slate scrim (`rgba(2, 6, 23, 0.5)`).

### Named Rules
- **The Quiet Canvas Rule.** Keep chrome flat and matte: zero `backdrop-filter` glassmorphism, zero gradient card fills, and zero colored glow shadows; reserve gradients exclusively for the `36px` Royal Blue brand crest and subtle `20% -> 0%` area-chart fills beneath data strokes.
- **The Zero-Nested-Card Rule.** Never place a bordered `.studio-card` inside another `.studio-card`. Group inner metric pairs inside borderless tonal wells (`bg-muted/60`, `12px` radius) and separate repeating rows with `1px` `divide-border` hairlines.

## Shapes

- **Extra Small (`6px`):** Keyboard shortcut caps (`Ctrl K`, `ESC`) and top corners of vertical chart bars (`radius={[6, 6, 0, 0]}`).
- **Small (`8px`):** Active tab buttons inside segmented trays, legend hover rows, and compact rail utility icon buttons (`Theme`, `Locale`).
- **Control (`10px`):** Obsidian rail nav links, brand crest square (`36px`), KPI tinted icon tiles (`36px`), privacy status badge, month stepper pill, currency selector, filter selects, search inputs, and header export buttons.
- **Medium (`12px`):** Segmented scope switcher trays, command search trigger bar, floating chart tooltips, inset stat wells, scope isolation banners, and rail profile well.
- **Card (`16px`):** All `.studio-card` analytics containers and the `Ctrl K` command search dialog.
- **Full Pill (`9999px`):** MoM delta badges, system/custom origin tags, sample-data chips, progress bar tracks/fills, legend dots, and user avatar circles.

## Components

- **Obsidian Sidebar Navigation Rail & Nav Item:** Full-height `#0F172A` (`#070B14` Dark) anchor with `16px 20px` padding, `36×36px` Royal Blue gradient crest (`#2563EB -> #1D4ED8`, `10px` radius), and five single-row nav links (`padding: 10px 12px`, `10px` radius, `17px` Lucide icons at `1.75` stroke). Inactive links read `#94A3B8` and shift to `rgba(255, 255, 255, 0.08)` hover with white text; active links wear `rgba(255, 255, 255, 0.13)` and semibold white text; keyboard focus shows a `2px` `#60A5FA` ring.
- **Primary & Secondary Export Buttons:** Compact `36px`-tall header action controls (`10px` radius, `12px` semibold copy). Primary CSV Export fills `#0F172A` (`#2563EB` Dark) with white text (`padding: 0 14px`), softening to `90%` opacity on hover and `40%` when disabled; Secondary JSON Export uses `studio-card` fill with a `1px` hairline border (`padding: 0 12px`) and shifts to `studio-well` on hover.
- **Studio KPI Card:** Breathing `16px`-radius `.studio-card` (`padding: 20px` desktop, `14px` mobile) pairing a top row (`36×36px` `10px`-radius semantic soft-tinted icon tile on the left, tabular full-pill MoM delta badge on the right) above the muted metric label, `26px` bold tabular KPI value, and secondary denominator line. Out-of-scope cards dim smoothly to `45%` opacity (`150ms`) when isolating `Daily Only` or `Travel Groups`.
- **Segmented Scope Switcher:** `12px`-radius `studio-well` tray (`padding: 4px`, `gap: 2px`) holding `role="tab"` buttons (`padding: 6px 12px`, `9px` radius, `12px` semibold). Active tab snaps to `studio-card` fill with primary ink and `tab-active` shadow; inactive tabs use muted ink darkening to primary ink on hover.
- **Privacy Status Badge:** Anchored above the rail footer profile well (`padding: 10px 12px`, `10px` radius), combining translucent emerald wash (`rgba(16, 185, 129, 0.12)`), a `16px` emerald shield icon (`#34D399`), and `11.5px` semibold `#6EE7B7` copy confirming zero personal ledger exposure.
- **Paired Payment-Tag Bar Row (Signature Component):** Hairline-divided row inside a `.studio-card` comparing selection-only payment tags across non-blended ledgers: bold method name on the left, two stacked `6px`-tall full-pill tracks in the center (Royal Blue `--chart-1` for Daily share above Warm Amber `--chart-2` for Travel share), and right-aligned tabular percentages colored `brand-ink` and `travel-ink`.
- **Command Search Trigger & Palette (`Ctrl K`):** `36px`-tall `12px`-radius muted trigger bar (`width: 288px–320px`, `padding: 0 12px`) with search icon, muted placeholder, and a `6px`-radius bordered `studio-card` `Ctrl K` keycap; opens a `512px`-max `16px`-radius dialog with live route/corridor/category jump filtering and `ESC` dismissal.
- **Interactive Charts & Data Tables:** Smooth monotone Recharts Area Charts (`2.4px–2.6px` strokes, `20% -> 0%` vertical gradients, dashed horizontal `#E2E8F0` gridlines, zero chart entry animation), interactive Category Donut (`56px` inner / `78px` outer radius, `2.5°` slice padding, centered total switching to hovered slice share), and hairline-ruled tables with `40%`-tinted muted header rows, `px-5 py-3.5` cell rhythm, and right-aligned tabular numeric columns.

## Do's and Don'ts

### Do:
- **Do** keep the Obsidian navigation rail (`#0F172A` Light / `#070B14` Dark) permanently anchored in both modes and use translucent white wells (`rgba(255, 255, 255, 0.06–0.13)`) for rail hierarchy.
- **Do** encode Everyday Daily Spending strictly in Royal Blue (`#2563EB` / `#60A5FA`) and isolated Travel & Event Groups strictly in Warm Amber (`#D97706` / `#F59E0B` / `#FBBF24`) across every chart, legend, badge, and payment-tag bar.
- **Do** apply `tabular-nums` on every KPI figure, MoM delta pill, FX conversion rate, chart axis, tooltip, and table column, with right-aligned numeric table columns.
- **Do** frame top-level analytics modules as single `.studio-card` containers (`16px` radius, `1px` `hairline-slate` / `dark-studio-well` border, `20px` padding) separated by `16px–20px` breathing gaps.
- **Do** label synthetic preview datasets clearly, preserve strict aggregated-only privacy posture, and maintain full Light/Dark and English/Simplified Chinese (`en`/`zh`) copy parity without truncation.

### Don't:
- **Don't** combine Daily Spending and Travel Group volume into one blended total, stacked area, or single progress bar.
- **Don't** introduce warm-cream serif editorial palettes, `backdrop-filter` glassmorphism, glowing neon dark-mode gradients, or nested bordered cards inside `.studio-card` surfaces.
- **Don't** display wallet balances, bank account balances, account-to-account transfers, or individual user notes, receipts, or personal salaries anywhere in the console.
- **Don't** use Crimson (`#E11D48` / `#FB7185`) for primary brand actions or routine navigation—keep it exclusively for destructive states, fetch errors, and over-budget indicators.
- **Don't** leave chart entry animations running (`isAnimationActive={false}`) or omit visible `:focus-visible` rings (`#2563EB` Light / `#60A5FA` Dark) on interactive tabs, rail links, and filters.
