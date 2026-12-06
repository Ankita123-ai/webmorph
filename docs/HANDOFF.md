# WebMorph — Handoff Documentation

## Overview

**WebMorph** is an adaptive payments-operations dashboard built with React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Zustand, Framer Motion, and Lucide icons.

- **Step 1 (Complete):** Dark-mode design system, 20 realistic payments-ops widgets, `WIDGET_REGISTRY`, and baseline Full Dashboard grid.
- **Step 2 (Complete):** Rule-based intent inference engine (`src/engine/`), `ContextSignals` adaptation, and Zustand state store (`src/store/morphStore.ts`).
- **Step 3 (Complete):** Adaptive app shell and Framer Motion layout-morphing renderer (`TopCommandBar`, `MorphSidebar`, `ControlsBar`, `MorphRenderer`, `WhyThisLayoutPanel`, `DeveloperDrawer`).
- **Step 4 (Complete):** Per-widget (`Pin`, `Hide`, `Not useful`) and whole-layout (`ThumbsUp`/`ThumbsDown`) user feedback loop (`src/store/feedbackStore.ts`), persisted in `localStorage`, integrated into widget ranking (`finalScore = baseWeight + intentMatch + urgencyBoost + userFeedback`), plus `AdaptationLogPanel`, score breakdown table, and `"Reset learning"`.
- **Step 5 (Complete):** Standout features:
  1. **7-Factor Context Signals Panel** (`ContextSignalsPanel.tsx`) with live `window.resize` screen-space tracking and per-signal impact indicators.
  2. **Clicks Saved Counter** (`intentMetadata.ts`, `ClicksSavedBanner.tsx`) with static vs. WebMorph step-by-step comparison and running session total.
  3. **Morph Timeline with Undo/Redo** (`MorphTimeline.tsx`, `Ctrl+Z` / `Ctrl+Shift+Z`, clickable layout history).
  4. **Before/After Compare** (`BeforeAfterCompare.tsx`) showing the 20-widget static dashboard side by side with the morphed workflow.
  5. **Accessibility Mode** (`wm-a11y` CSS + `TopCommandBar` toggle + `MorphSidebar` arrow-key navigation): large text, high contrast, single-column layout, instant transitions, and visible focus outlines.
  6. **Next-Intent Suggestions** (`NextIntentBar.tsx`) recommending 2–3 follow-up workflows after each morph.

---

## Configuration & Styling

- **`vite.config.ts`**: `@tailwindcss/vite` + `@vitejs/plugin-react` + `resolve.alias` mapping `'react-is'` to `src/shims/react-is.ts` for offline Recharts compatibility.
- **`src/shims/react-is.ts`**: Minimal React 19 `isFragment` shim.
- **`index.html` & `src/index.css`**: Dark-mode `#09090B` canvas, `#111114` surface, `rgba(255,255,255,0.08)` borders, Indigo (`#6366F1`) and Emerald (`#10B981`) accents, `Inter` font stack, `tabular-nums`, `:focus-visible` outlines, and `.wm-a11y` / `.wm-a11y-root` large-text & high-contrast rules.

---

## Architecture & File Map

### Widget Registry & Widgets
- **`src/types/widget.ts`**: `WidgetSize`, `WidgetCategory`, `WidgetProps`, `WidgetRegistryEntry`.
- **`src/data/mockPaymentsData.ts`**: Coherent mock telemetry for all 20 widgets.
- **`src/registry/widgetRegistry.ts`**: Exports `WIDGET_REGISTRY` (20 entries), `WIDGET_REGISTRY_MAP`, and `getWidgetById(id)`.
- **`src/components/widgets/*.tsx`**: 20 operational widgets, each adapting to `compact`, `standard`, and `expanded` sizes.
- **`src/components/ui/`**: `Badge.tsx`, `MetricHeader.tsx`, `ProgressBar.tsx`, `ChartTooltip.tsx`, and `WidgetShell.tsx` (with `Pin`, `Hide`, and `Not useful` feedback buttons).

### Intent Engine, Metadata & Stores
- **`src/engine/types.ts`**: `LayoutSpec`, `ContextSignals` (`device`, `urgency`, `accessibility`, `role`, `screenWidth`, `screenSpace`), `ScreenSpaceTier`, `WidgetScoreBreakdown`, `classifyScreenSpace()`, and plain TypeScript runtime type guards.
- **`src/engine/intents.ts`**: 6 intents (`investigate_failures`, `review_revenue`, `fraud_response`, `process_refunds`, `settlement_check`, `executive_summary`) with `keywords[]`, `baseSpec`, and per-role variations (`ops-engineer`, `executive`, `support-agent`), using `partitionWidgets()` over verified `WIDGET_REGISTRY` IDs.
- **`src/engine/intentMetadata.ts`**: `CLICK_COMPARISONS`, `getClickComparison()`, and `NEXT_INTENT_SUGGESTIONS` powering the Clicks Saved counter and Next-Intent suggestions.
- **`src/engine/ruleEngine.ts`**: `detectIntent(text, signals, feedback?) -> LayoutSpec` with phrase/keyword scoring, `< 0.3` fallback to `full_dashboard`, `ContextSignals` (including `screenSpace`) adaptations, and `finalScore = baseWeight + intentMatch + urgencyBoost + userFeedback` ranking.
- **`src/store/feedbackStore.ts`**: Zustand store (`useFeedbackStore`) persisting per-widget, per-intent `adjustments`, `pinned`, `counts`, `layoutVotes`, and `adaptationLog` to `localStorage` (`webmorph_feedback_v1`) in `try/catch`.
- **`src/store/morphStore.ts`**: Zustand store (`useMorphStore`) holding `currentSpec`, `signals`, `history[]`, `timeline[]`, `timelineIndex`, `sessionClicksSaved`, `compareMode`, `a11yMode`, `activeStepIndex`, `activeCategoryFilter`, `actionFeedback`, plus `updateScreenWidth`, `jumpToTimeline`, `undoMorph`, `redoMorph`, `toggleCompareMode`, and `toggleA11yMode`.

### Adaptive Shell & Standout Feature Components
- **`src/App.tsx`**: Listens to `window.resize` (`updateScreenWidth`), syncs `wm-a11y` class on `<html>`, and composes the shell.
- **`src/components/TopCommandBar.tsx`**: Sticky top bar with inline command input + `Ctrl+K` / `Cmd+K` focus & suggestions dropdown, example chips, **Accessibility Mode** toggle, **"Full Dashboard"** reset button, and quick `ContextSignals` selectors.
- **`src/components/ControlsBar.tsx`**: Renders `spec.controls`, **Context Signals (7)** toggle, **Before / After** toggle, whole-layout Thumbs Up/Down, **Why this layout?**, **Adaptation Log**, **Reset learning**, and **Developer** drawer toggle.
- **`src/components/ContextSignalsPanel.tsx`**: Displays all 7 factors (Task, Device, Screen Space, History, Urgency, Stage & Role, Accessibility) with current values, live influence explanations, and impact meters.
- **`src/components/ClicksSavedBanner.tsx`**: Displays `"Static: X clicks / WebMorph: Y clicks, Z% faster"`, running session total, and an expandable side-by-side step comparison list.
- **`src/components/MorphTimeline.tsx`**: Horizontal morph history strip with clickable layout entries, **Undo / Redo** buttons, and `Ctrl+Z` / `Ctrl+Shift+Z` shortcuts.
- **`src/components/BeforeAfterCompare.tsx`**: Side-by-side comparison of the 20-widget static dashboard vs. the current morphed layout.
- **`src/components/MorphSidebar.tsx`**: Dynamic `spec.navigation` step list with progress bar, `aria-current="step"`, and `ArrowUp` / `ArrowDown` / `Home` / `End` keyboard navigation.
- **`src/components/MorphRenderer.tsx`**: Framer Motion `<MotionConfig>` + `<LayoutGroup>` + `<AnimatePresence mode="popLayout">` renderer supporting `a11yMode` (1-column, expanded, instant transitions) and mobile 1-step Back/Next stepper, followed by `NextIntentBar`.
- **`src/components/NextIntentBar.tsx`**: Renders 2–3 next-intent suggestion chips after each morph.
- **`src/components/WhyThisLayoutPanel.tsx`**, **`AdaptationLogPanel.tsx`**, **`DeveloperDrawer.tsx`**: Explainability, plain-English adaptation log, and raw JSON inspection.

---

## Verification Status

- `npm run build` (`tsc -b && vite build`): Passed with 0 errors.
- `npm run lint` (`oxlint`): Passed with 0 warnings and 0 errors across 50 files.
