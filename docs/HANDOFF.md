# WebMorph — Step 1 Handoff

## Overview

Step 1 establishes the static **"Full Dashboard" baseline** for **WebMorph**, a payments-operations dashboard built with React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, and Lucide icons. All 20 operational widgets are implemented, backed by coherent mock telemetry, registered in a typed `WIDGET_REGISTRY`, and rendered in a 12-column dark-mode grid.

The intent inference engine and adaptive morphing layout system are intentionally **not** built yet; Step 1 provides the clean component contracts, metadata (`tags`, `supportedSizes`, `baseWeight`), and visual foundation that Step 2 will orchestrate.

---

## Configuration & Styling

- **`vite.config.ts`**: Configured `@tailwindcss/vite` alongside `@vitejs/plugin-react`. Also defines a `resolve.alias` mapping `'react-is'` to `src/shims/react-is.ts` (Recharts imports `isFragment` from `react-is`, which was not present in offline `node_modules`).
- **`src/shims/react-is.ts`**: Minimal React 19 compatible `isFragment` shim using `Fragment` and `isValidElement` from `'react'`.
- **`index.html`**: Sets `class="dark"`, `#09090B` background, and title `WebMorph — Payments Operations`.
- **`src/index.css`**: Uses `@import "tailwindcss";`, `@theme` font stacks (`Inter` + monospace fallback), `tabular-nums`, and dark surface CSS custom properties:
  - Canvas: `#09090B`
  - Card Surface: `#111114`
  - Subtle Borders: `rgba(255, 255, 255, 0.08)`
  - Primary Accent: `#6366F1` (Indigo)
  - Secondary Accent: `#10B981` (Emerald)
- **`src/App.css`**: Starter Vite styles removed.

---

## Architecture & File Map

### Contracts & Data
- **`src/types/widget.ts`**:
  - `WidgetSize = 'compact' | 'standard' | 'expanded'`
  - `WidgetCategory = 'revenue' | 'reliability' | 'risk' | 'settlement' | 'merchants'`
  - `WidgetProps`: `{ size: WidgetSize }`
  - `WidgetRegistryEntry`: `{ id, title, subtitle, category, component, tags, supportedSizes, baseWeight, defaultSize }`
- **`src/data/mockPaymentsData.ts`**: Typed mock datasets for all 20 widgets (24h volume/net revenue series, failed transactions, 4xx/5xx error rate series, fraud alerts, refunds queue, settlement batches, P50/P95/P99 latency, top merchants, chargebacks, auth funnel, payment method mix, smart retry recovery, webhook endpoints, FX currency exposure, decline codes, acquirer routing, 3DS 2.0 metrics, reserve liquidity, SLA incidents, and KYC underwriting queue).

### Reusable UI Primitives (`src/components/ui/`)
- **`Badge.tsx`**: Compact pill badge (`neutral`, `indigo`, `emerald`, `amber`, `rose`).
- **`MetricHeader.tsx`**: Tabular KPI header with optional signed delta and secondary context label.
- **`ProgressBar.tsx`**: Thin horizontal bar (`indigo`, `emerald`, `muted`).
- **`ChartTooltip.tsx`**: Dark translucent tooltip styled for Recharts charts.
- **`WidgetShell.tsx`**: Standardized widget frame rendering `WidgetRegistryEntry` with grid column spans mapped to `WidgetSize` (`compact` = 3 cols on `xl`, `standard` = 4 cols, `expanded` = 8 cols), title, `baseWeight` indicator, per-widget size switcher (`compact | standard | expanded`), and tag footer.

### Shell & Grid
- **`src/components/DashboardHeader.tsx`**: Sticky header with `Full Dashboard` badge, `20/20 widgets` counter, live SLA pill, global density preset selector (`Registry Default`, `Compact`, `Standard`, `Expanded`), and `Reset` control.
- **`src/components/FullDashboardGrid.tsx`**: Renders every entry in `WIDGET_REGISTRY` inside a 12-column CSS grid (`gap-4`, 8px spacing system).
- **`src/App.tsx`**: Holds local `globalPreset` and per-widget `sizeOverrides` state for inspecting widget sizes in Full Dashboard mode.

---

## Widget Registry (`src/registry/widgetRegistry.ts`)

Exports `WIDGET_REGISTRY` (20 entries), `WIDGET_REGISTRY_MAP`, and `getWidgetById(id)`. Every widget implements `WidgetProps` (`{ size }`) and adapts its information density, columns, and chart detail across `compact`, `standard`, and `expanded` sizes.

| # | ID | Title | Category | `baseWeight` | `defaultSize` | Tags |
|---|---|---|---|---:|---|---|
| 1 | `revenue-trend` | Revenue & Gross Volume | `revenue` | 0.96 | `expanded` | `revenue`, `volume`, `executive`, `trend` |
| 2 | `auth-approval-rate` | Authorization Funnel | `revenue` | 0.90 | `standard` | `authorization`, `conversion`, `funnel`, `cards` |
| 3 | `failed-transactions` | Failed Transactions | `reliability` | 0.94 | `expanded` | `failures`, `declines`, `incident`, `debug` |
| 4 | `error-rate-chart` | API & Gateway Error Rate | `reliability` | 0.92 | `standard` | `errors`, `5xx`, `sla`, `incident` |
| 5 | `fraud-alerts` | Fraud & Velocity Alerts | `risk` | 0.89 | `standard` | `fraud`, `risk`, `security`, `alerts` |
| 6 | `refunds-queue` | Refunds & Reversals Queue | `settlement` | 0.78 | `standard` | `refunds`, `queue`, `operations`, `sla` |
| 7 | `settlement-status` | Settlement & Payout Rails | `settlement` | 0.86 | `standard` | `settlement`, `payouts`, `treasury`, `ach` |
| 8 | `gateway-latency` | Gateway Latency (P50/P95/P99) | `reliability` | 0.85 | `standard` | `latency`, `performance`, `p95`, `gateway` |
| 9 | `top-merchants` | Top Merchants | `merchants` | 0.84 | `standard` | `merchants`, `accounts`, `volume`, `revenue` |
| 10 | `chargebacks-disputes` | Chargebacks & Representment | `risk` | 0.81 | `standard` | `chargebacks`, `disputes`, `risk`, `compliance` |
| 11 | `payment-methods-mix` | Payment Method Mix | `revenue` | 0.72 | `compact` | `methods`, `cards`, `wallets`, `mix` |
| 12 | `retry-recovery` | Smart Retry Recovery | `revenue` | 0.75 | `compact` | `retries`, `dunning`, `recovery`, `revenue` |
| 13 | `webhook-delivery` | Webhook Delivery Health | `reliability` | 0.74 | `compact` | `webhooks`, `events`, `developer`, `reliability` |
| 14 | `currency-fx-exposure` | Multi-Currency & FX | `settlement` | 0.68 | `compact` | `fx`, `currency`, `treasury`, `global` |
| 15 | `decline-reasons` | Top Decline Codes | `reliability` | 0.82 | `standard` | `declines`, `codes`, `issuer`, `diagnostics` |
| 16 | `acquirer-routing` | Smart Acquirer Routing | `reliability` | 0.83 | `standard` | `routing`, `acquirers`, `failover`, `gateway` |
| 17 | `three-ds-challenge` | 3DS 2.0 Challenge Flow | `risk` | 0.71 | `standard` | `3ds`, `authentication`, `friction`, `compliance` |
| 18 | `reserve-liquidity` | Reserves & Float Liquidity | `settlement` | 0.76 | `standard` | `liquidity`, `reserves`, `treasury`, `float` |
| 19 | `sla-incidents` | Active Ops Incidents | `reliability` | 0.88 | `standard` | `incidents`, `sev`, `status`, `oncall` |
| 20 | `kyc-underwriting` | Merchant KYC & Underwriting | `merchants` | 0.65 | `standard` | `kyc`, `aml`, `onboarding`, `compliance` |

---

## Verification Status

- `npm run build` (`tsc -b && vite build`): Passed with 0 TypeScript or bundle errors.
- `npm run lint` (`oxlint`): Passed with 0 warnings and 0 errors across 34 files.

---

## Notes for Step 2 (Intent Engine & Adaptive Morphing)

1. `WIDGET_REGISTRY` already carries semantic `tags`, `category`, `baseWeight`, and `supportedSizes` (`compact`, `standard`, `expanded`) so an intent scorer can re-rank, filter, promote, or demote widgets and pick target sizes without modifying widget internals.
2. `framer-motion` and `zustand` are installed in `package.json` and ready to be wired into layout-transition orchestration and intent state management.
3. `FullDashboardGrid` remains usable as the explicit fallback/baseline mode alongside future morphed operational views.
