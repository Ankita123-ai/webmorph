# WebMorph — Handoff Documentation

## Overview

**WebMorph** is an adaptive payments-operations dashboard built with React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Zustand, Framer Motion, and Lucide icons.

- **Step 1 (Complete):** Dark-mode design system, 20 realistic payments-ops widgets, `WIDGET_REGISTRY`, and baseline Full Dashboard grid.
- **Step 2 (Complete):** Rule-based intent inference engine (`src/engine/`), `ContextSignals` adaptation, and Zustand state store (`src/store/morphStore.ts`).
- **Step 3 (Complete):** Adaptive app shell and Framer Motion layout-morphing renderer (`TopCommandBar`, `MorphSidebar`, `ControlsBar`, `MorphRenderer`, `WhyThisLayoutPanel`, `DeveloperDrawer`).
- **Step 4 (Complete):** Per-widget & whole-layout user feedback loop (`src/store/feedbackStore.ts`), persisted in `localStorage`, integrated into widget ranking (`finalScore = baseWeight + intentMatch + urgencyBoost + userFeedback`), plus `AdaptationLogPanel`, score breakdown table, and `"Reset learning"` control.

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
- **`src/components/ui/`**: `Badge.tsx`, `MetricHeader.tsx`, `ProgressBar.tsx`, `ChartTooltip.tsx`, and `WidgetShell.tsx` (now includes `Pin`, `Hide`, and `Not useful` feedback buttons on every widget).

### Intent Engine, Ranking & Stores
- **`src/engine/types.ts`**: `LayoutSpec`, `ContextSignals`, `WidgetScoreBreakdown`, and plain TypeScript runtime type guards (`isContextSignals`, `isWidgetScoreBreakdown`, `isLayoutSpec`, etc.).
- **`src/engine/intents.ts`**: 6 intents (`investigate_failures`, `review_revenue`, `fraud_response`, `process_refunds`, `settlement_check`, `executive_summary`) with `keywords[]`, `baseSpec`, and per-role variations (`ops-engineer`, `executive`, `support-agent`), using `partitionWidgets()` over verified `WIDGET_REGISTRY` IDs.
- **`src/engine/ruleEngine.ts`**:
  - `detectIntent(text, signals, feedback?) -> LayoutSpec` with phrase/keyword scoring, `< 0.3` confidence fallback to `full_dashboard`, and `ContextSignals` adaptations.
  - Computes widget ranking using `finalScore = baseWeight + intentMatch + urgencyBoost + userFeedback` and attaches `scoreBreakdowns: WidgetScoreBreakdown[]` to `LayoutSpec`.
  - Pinned widgets always appear in `flow`; hidden/penalized widgets drop to `secondary` (1st hide or `<= -0.40`) or `hidden` (2+ hides or `<= -0.80`) for that intent.
- **`src/store/feedbackStore.ts`**: Zustand store (`useFeedbackStore`) persisting per-widget, per-intent `adjustments`, `pinned`, `counts`, `layoutVotes`, and `adaptationLog` to `localStorage` (`webmorph_feedback_v1`) wrapped in `try/catch`. Actions:
  - `pinWidget` (`+0.65` boost / toggle)
  - `hideWidget` (`-0.45` penalty + deprioritization count)
  - `markNotUseful` (`-0.20` penalty)
  - `voteLayout` (`±0.12` flow, `±0.06` secondary)
  - `resetLearning` (clears state + `localStorage`)
- **`src/store/morphStore.ts`**: Zustand store (`useMorphStore`) holding `currentSpec`, `signals`, `history[]`, `lastInput`, `activeStepIndex`, `activeCategoryFilter`, `actionFeedback`, and `recomputeWithFeedback()` to immediately re-rank and morph the layout after feedback events.

### Adaptive Shell & Morph Renderer
- **`src/App.tsx`**: Assembles `TopCommandBar`, `ControlsBar`, `WhyThisLayoutPanel`, `AdaptationLogPanel`, `MorphSidebar`, `MorphRenderer`, and `DeveloperDrawer`.
- **`src/components/TopCommandBar.tsx`**: Sticky top bar with inline command input + `Ctrl+K` / `Cmd+K` focus & quick-intent dropdown, example chips, `"Full Dashboard"` reset button, and `ContextSignals` selectors.
- **`src/components/MorphSidebar.tsx`**: Dynamically rebuilds from `spec.navigation` into numbered workflow steps with a progress bar and click-to-focus scrolling; shows category sections in `full_dashboard` mode.
- **`src/components/ControlsBar.tsx`**: Renders `spec.controls` action buttons, whole-layout Thumbs Up / Thumbs Down controls, `"Why this layout?"`, `"Adaptation Log"`, `"Reset learning"`, and `"Developer"` drawer toggles.
- **`src/components/MorphRenderer.tsx`**: Framer Motion `<MotionConfig>` + `<LayoutGroup>` + `<AnimatePresence mode="popLayout">` renderer with ~450ms spring (or instant when `reduced-motion`), connecting arrows between `spec.flow` steps, `spec.secondary` side rail, density-to-size mapping, and mobile 1-step-at-a-time Back/Next stepper.
- **`src/components/WhyThisLayoutPanel.tsx`**: Collapsible explainability panel showing `intent`, `confidence`, `reasons[]`, `ContextSignals`, and the per-widget `Widget Ranking Breakdown` table (`baseWeight + intentMatch + urgencyBoost + userFeedback = finalScore`).
- **`src/components/AdaptationLogPanel.tsx`**: Collapsible log showing plain-English adaptation entries (e.g., `"You hid Revenue & Gross Volume 3 times for 'Investigate Payment Failures', so it is deprioritized."`) and a `"Reset learning"` button.
- **`src/components/DeveloperDrawer.tsx`**: Collapsible bottom-right drawer displaying raw `LayoutSpec` + `ContextSignals` JSON and `history.length`.

---

## Verification Status

- `npm run build` (`tsc -b && vite build`): Verified cleanly after final edits.
- `npm run lint` (`oxlint`): Verified cleanly after final edits.
