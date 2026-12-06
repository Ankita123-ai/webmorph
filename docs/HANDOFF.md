# WebMorph — Handoff Documentation

## Overview

**WebMorph** is a payments-operations dashboard built with React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Zustand, and Lucide icons.

- **Step 1 (Complete):** Dark-mode design system, 20 realistic payments-ops widgets, `WIDGET_REGISTRY`, and static `"Full Dashboard"` 12-column grid.
- **Step 2 (Complete):** Rule-based intent inference engine (`src/engine/`), Zustand state store (`src/store/morphStore.ts`), and temporary command + `ContextSignals` verification console at the top of `src/App.tsx`. Visual layout morphing comes in Step 3.

---

## Configuration & Styling

- **`vite.config.ts`**: Configured `@tailwindcss/vite` alongside `@vitejs/plugin-react`, plus a `resolve.alias` mapping `'react-is'` to `src/shims/react-is.ts` (Recharts imports `isFragment` from `react-is`, which was absent in offline `node_modules`).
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

## Step 1: Widgets & Registry

### Contracts & Data
- **`src/types/widget.ts`**:
  - `WidgetSize = 'compact' | 'standard' | 'expanded'`
  - `WidgetCategory = 'revenue' | 'reliability' | 'risk' | 'settlement' | 'merchants'`
  - `WidgetProps`: `{ size: WidgetSize }`
  - `WidgetRegistryEntry`: `{ id, title, subtitle, category, component, tags, supportedSizes, baseWeight, defaultSize }`
- **`src/data/mockPaymentsData.ts`**: Typed mock telemetry datasets for all 20 widgets.

### UI Primitives (`src/components/ui/`)
- `Badge.tsx`, `MetricHeader.tsx`, `ProgressBar.tsx`, `ChartTooltip.tsx`, `WidgetShell.tsx`.

### Widget Registry (`src/registry/widgetRegistry.ts`)
Exports `WIDGET_REGISTRY` (20 entries), `WIDGET_REGISTRY_MAP`, and `getWidgetById(id)`.

| # | ID | Title | Category | `baseWeight` | `defaultSize` |
|---|---|---|---|---:|---|
| 1 | `revenue-trend` | Revenue & Gross Volume | `revenue` | 0.96 | `expanded` |
| 2 | `auth-approval-rate` | Authorization Funnel | `revenue` | 0.90 | `standard` |
| 3 | `failed-transactions` | Failed Transactions | `reliability` | 0.94 | `expanded` |
| 4 | `error-rate-chart` | API & Gateway Error Rate | `reliability` | 0.92 | `standard` |
| 5 | `fraud-alerts` | Fraud & Velocity Alerts | `risk` | 0.89 | `standard` |
| 6 | `refunds-queue` | Refunds & Reversals Queue | `settlement` | 0.78 | `standard` |
| 7 | `settlement-status` | Settlement & Payout Rails | `settlement` | 0.86 | `standard` |
| 8 | `gateway-latency` | Gateway Latency (P50/P95/P99) | `reliability` | 0.85 | `standard` |
| 9 | `top-merchants` | Top Merchants | `merchants` | 0.84 | `standard` |
| 10 | `chargebacks-disputes` | Chargebacks & Representment | `risk` | 0.81 | `standard` |
| 11 | `payment-methods-mix` | Payment Method Mix | `revenue` | 0.72 | `compact` |
| 12 | `retry-recovery` | Smart Retry Recovery | `revenue` | 0.75 | `compact` |
| 13 | `webhook-delivery` | Webhook Delivery Health | `reliability` | 0.74 | `compact` |
| 14 | `currency-fx-exposure` | Multi-Currency & FX | `settlement` | 0.68 | `compact` |
| 15 | `decline-reasons` | Top Decline Codes | `reliability` | 0.82 | `standard` |
| 16 | `acquirer-routing` | Smart Acquirer Routing | `reliability` | 0.83 | `standard` |
| 17 | `three-ds-challenge` | 3DS 2.0 Challenge Flow | `risk` | 0.71 | `standard` |
| 18 | `reserve-liquidity` | Reserves & Float Liquidity | `settlement` | 0.76 | `standard` |
| 19 | `sla-incidents` | Active Ops Incidents | `reliability` | 0.88 | `standard` |
| 20 | `kyc-underwriting` | Merchant KYC & Underwriting | `merchants` | 0.65 | `standard` |

---

## Step 2: Intent Engine & Store

### Engine (`src/engine/`)
- **`src/engine/types.ts`**:
  - `LayoutSpec`: `{ intent, label, confidence, urgency, density, flow, secondary, hidden, navigation, controls, reasons }`
  - `ContextSignals`: `{ device, urgency, accessibility, role }`
  - Plain TypeScript runtime type guards (no Zod): `isUrgencyLevel`, `isLayoutDensity`, `isDeviceType`, `isAccessibilityMode`, `isUserRole`, `isContextSignals`, `isLayoutSpec`.
- **`src/engine/intents.ts`**:
  - Defines 6 intents in `INTENT_DEFINITIONS`, each with `keywords[]`, a `baseSpec`, and per-role variations (`ops-engineer`, `executive`, `support-agent`), referencing only verified IDs from `WIDGET_REGISTRY` via `partitionWidgets()`:
    1. `investigate_failures` — enforces the 4-step workflow `Failed Transactions -> Root Cause -> Related Events -> Resolution` (`flow` widgets vary by role, starting with `failed-transactions`).
    2. `review_revenue`
    3. `fraud_response`
    4. `process_refunds`
    5. `settlement_check`
    6. `executive_summary`
- **`src/engine/ruleEngine.ts`**:
  - `detectIntent(text, signals) -> LayoutSpec`:
    - Boundary-aware phrase & keyword scoring (`+0.58` / `+0.22` for phrases, `+0.42` / `+0.16` for single tokens, runner-up ambiguity penalty) with human-readable `reasons[]` (e.g., `"Matched 'failed transactions'"`).
    - Falls back to `full_dashboard` when `confidence < 0.3`.
    - Applies `ContextSignals`:
      - `role`: selects the role-specific `flow`, `secondary`, `navigation`, `controls`, and `density`.
      - `urgency: "high"`: elevates `urgency` and promotes alert/incident widgets (`sla-incidents`, `fraud-alerts`, etc.) while preserving the `investigate_failures` 4-step sequence.
      - `device: "mobile"`: switches `density` to `"compact"` and trims `flow` to one step at a time (deferring remaining steps to `secondary` and adding `"Next Step"` control). `device: "tablet"` softens `"expanded"` to `"focused"`.
      - `accessibility: "low-vision"`: forces `"expanded"` density and caps visible `flow`/`secondary` widgets (moving extras to `hidden`). `accessibility: "reduced-motion"` adds `"Instant Transitions"` to `controls`.

### State & Verification UI
- **`src/store/morphStore.ts`**: Zustand store (`useMorphStore`) holding `currentSpec`, `signals`, `history[]` of past `LayoutSpec` objects (capped at 20), `lastInput`, `submitIntent(text)`, `setSignals(partial)`, and `resetSpec()`.
- **`src/components/IntentTestConsole.tsx`** (mounted in `src/App.tsx`): Temporary Step 2 command input, quick sample prompts, `ContextSignals` selectors (`device`, `urgency`, `accessibility`, `role`), and formatted `LayoutSpec` JSON inspector above the static Full Dashboard grid.

---

## Verification Status

- `npm run build` (`tsc -b && vite build`): Passed with 0 errors.
- `npm run lint` (`oxlint`): Passed with 0 warnings and 0 errors across 39 files.

---

## Notes for Step 3 (Visual Morphing)

1. Replace or minimize `IntentTestConsole.tsx` into the permanent command bar / morph trigger, and render the workspace from `useMorphStore((s) => s.currentSpec)`:
   - `full_dashboard` renders `FullDashboardGrid`.
   - Focused intents render `flow` widgets in the step-by-step sequence with `navigation` sidebar labels, `controls` action bar, `secondary` drawer/strip, and `reasons` explainability pill.
2. Honor `currentSpec.density` (`compact` | `focused` | `expanded`) when mapping widget sizes, and respect `signals.accessibility === 'reduced-motion'` in `framer-motion` transitions.
