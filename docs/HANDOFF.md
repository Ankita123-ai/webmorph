# WebMorph — Handoff Documentation

## Overview

**WebMorph** is an adaptive payments-operations dashboard built with React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Zustand, Framer Motion, and Lucide icons.

- **Step 1 (Complete):** Dark-mode design system, 20 realistic payments-ops widgets, `WIDGET_REGISTRY`, and baseline Full Dashboard grid.
- **Step 2 (Complete):** Rule-based intent inference engine (`src/engine/`), `ContextSignals` adaptation, and Zustand state store (`src/store/morphStore.ts`).
- **Step 3 (Complete):** Full adaptive app shell and Framer Motion layout-morphing renderer (`TopCommandBar`, `MorphSidebar`, `ControlsBar`, `MorphRenderer`, `WhyThisLayoutPanel`, `DeveloperDrawer`).

---

## Configuration & Styling

- **`vite.config.ts`**: `@tailwindcss/vite` + `@vitejs/plugin-react` + `resolve.alias` mapping `'react-is'` to `src/shims/react-is.ts` for offline Recharts compatibility.
- **`src/shims/react-is.ts`**: Minimal React 19 `isFragment` shim.
- **`index.html` & `src/index.css`**: Dark-mode `#09090B` canvas, `#111114` surface, `rgba(255,255,255,0.08)` borders, Indigo (`#6366F1`) and Emerald (`#10B981`) accents, `Inter` font stack, and `tabular-nums`.

---

## Architecture & File Map

### Widget Registry & Widgets
- **`src/types/widget.ts`**: `WidgetSize`, `WidgetCategory`, `WidgetProps`, `WidgetRegistryEntry`.
- **`src/data/mockPaymentsData.ts`**: Coherent mock telemetry for all 20 widgets.
- **`src/registry/widgetRegistry.ts`**: Exports `WIDGET_REGISTRY` (20 entries), `WIDGET_REGISTRY_MAP`, and `getWidgetById(id)`.
- **`src/components/widgets/*.tsx`**: 20 operational widgets, each adapting to `compact`, `standard`, and `expanded` sizes.
- **`src/components/ui/`**: `Badge.tsx`, `MetricHeader.tsx`, `ProgressBar.tsx`, `ChartTooltip.tsx`, `WidgetShell.tsx`.

### Intent Engine & Store
- **`src/engine/types.ts`**: `LayoutSpec`, `ContextSignals`, and plain TypeScript runtime type guards (`isContextSignals`, `isLayoutSpec`, etc.).
- **`src/engine/intents.ts`**: 6 intents (`investigate_failures`, `review_revenue`, `fraud_response`, `process_refunds`, `settlement_check`, `executive_summary`) with `keywords[]`, `baseSpec`, and per-role variations (`ops-engineer`, `executive`, `support-agent`), using `partitionWidgets()` over verified `WIDGET_REGISTRY` IDs.
- **`src/engine/ruleEngine.ts`**: `detectIntent(text, signals) -> LayoutSpec` with phrase/keyword scoring, `< 0.3` confidence fallback to `full_dashboard`, and adaptations for `device` (`mobile` -> `compact` density + 1-step-at-a-time controls), `urgency` (`high` -> boosts alert/incident widgets), `accessibility` (`low-vision` -> `expanded` density + fewer widgets; `reduced-motion` -> instant transitions), and `role`.
- **`src/store/morphStore.ts`**: Zustand store (`useMorphStore`) holding `currentSpec`, `signals`, `history[]`, `lastInput`, `activeStepIndex`, `activeCategoryFilter`, and `actionFeedback`.

### Adaptive Shell & Morph Renderer (Step 3)
- **`src/App.tsx`**: Assembles the adaptive layout shell (`TopCommandBar`, `ControlsBar`, `WhyThisLayoutPanel`, `MorphSidebar`, `MorphRenderer`, `DeveloperDrawer`).
- **`src/components/TopCommandBar.tsx`**: Sticky top bar with inline command input + `Ctrl+K` / `Cmd+K` focus & quick-intent dropdown, example intent chips (`"Investigate failed transactions"`, `"Fraud right now"`, `"Executive summary"`, etc.), `"Full Dashboard"` reset button, and `ContextSignals` selectors (`device`, `urgency`, `accessibility`, `role`).
- **`src/components/MorphSidebar.tsx`**: Dynamically rebuilds from `spec.navigation` into numbered workflow steps with a progress bar and click-to-focus step scrolling; switches to category sections (`All Widgets`, `Revenue & Auth`, `Reliability & SLA`, `Risk & Fraud`, `Settlement & FX`, `Merchants & KYC`) in `full_dashboard` mode.
- **`src/components/ControlsBar.tsx`**: Renders `spec.controls` as intent-specific action buttons, displays execution feedback, and toggles `"Why this layout?"` and `"Developer"` drawers.
- **`src/components/MorphRenderer.tsx`**:
  - Wraps the workspace in Framer Motion `<MotionConfig>` + `<LayoutGroup>` + `<AnimatePresence mode="popLayout">` with a ~450ms spring (`stiffness: 270, damping: 27, mass: 0.9`) or instant `{ duration: 0 }` when `signals.accessibility === 'reduced-motion'`.
  - Renders `spec.flow` as numbered step cards with directional connecting arrows, `spec.secondary` in a supporting side rail, animates `spec.hidden` widgets out, and maps `spec.density` (`compact`, `focused`, `expanded`) to each widget's `supportedSizes`.
  - When `signals.device === 'mobile'`, renders one step at a time with `Back` and `Next` stepper controls.
- **`src/components/WhyThisLayoutPanel.tsx`**: Collapsible explainability panel showing inferred `intent`, `label`, `confidence` bar, `reasons[]`, and active `ContextSignals`.
- **`src/components/DeveloperDrawer.tsx`**: Collapsible bottom-right drawer displaying the raw `LayoutSpec` + `ContextSignals` JSON and `history.length`.

---

## Verification Status

- `npm run build` (`tsc -b && vite build`): Passed with 0 errors.
- `npm run lint` (`oxlint`): Passed with 0 warnings and 0 errors across 42 files.
