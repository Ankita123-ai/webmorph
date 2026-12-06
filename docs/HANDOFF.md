# WebMorph — Handoff Documentation

## Overview

**WebMorph** is an adaptive payments-operations dashboard built with React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Zustand, Framer Motion, and Lucide icons.

- **Steps 1–8B (Complete):** 20 payments-ops widgets, `WIDGET_REGISTRY`, rule engine + Gemini `/api/intent` with 3s fallback, `morphStore` + `feedbackStore` + `simulationStore` + `interactionStore` + `explainabilityStore`, slim 64px `TopCommandBar`, unified `RightDrawer` (`Signals`, `Why`, `Diff`, `Log`, `Eval`, `JSON`, `Lab`), auto-hiding `SubHeaderBar`, bottom-docked 28px `MorphTimeline`, sticky sidebar & step-progress bar, dense masonry layout, Focus Mode (`F`), Lock Layout, Onboarding Tour, `Ctrl+K` Command Palette, `?` Shortcuts, Presenter Mode (`Demo`), Voice Input, Personas, Share URL, Incident Simulator, Implicit Intent detection, Device Frame Switcher, Morph Diff, Why Not search, and 30-case Evaluation Suite.
- **Step 8C (Complete — Additive Smarter Understanding & Accessibility):**
  1. **Parameters in Intents (`src/engine/entityExtractor.ts`, `src/store/contextExtensionStore.ts`, `SubHeaderBar.tsx`, widgets):** Extracts merchant names, gateways (`Adyen`, `Chase Paymentech`, `Checkout`, `Worldpay`, `Stripe`), time windows (`last hour`, `today`, `last 15m`), and severities (`5xx`, `urgent`, `high-risk`), applies them as live filters on `FailedTransactionsWidget`, `FraudAlertsWidget`, `RefundsQueueWidget`, and `AcquirerRoutingWidget`, and renders removable filter chips under the command bar.
  2. **Compound Intents (`src/engine/compoundEngine.ts`, `contextExtensionStore.ts`, `RightDrawer` `"Why"` tab):** When two intents score closely (e.g., `"failed transactions and fraud"`), merges flows with deduplication, displays combined labels, and explains the blend in the `Why` tab.
  3. **Multilingual (`src/engine/intents.ts`, `TopCommandBar.tsx`):** Added Hindi and Kannada keywords to all 6 intents with Unicode-safe boundary matching, plus an `en-IN` / `hi-IN` / `kn-IN` speech recognition language selector next to the command bar Mic button.
  4. **Auto Accessibility Detection (`contextExtensionStore.ts`, `App.tsx`, `src/index.css`, `RightDrawer` `"Signals"` tab):** Reads `(prefers-reduced-motion: reduce)`, `(prefers-contrast: more)`, `(prefers-color-scheme)`, and `(pointer: coarse)` on load and change, applies instant transitions, `.wm-high-contrast`, and 44px `.wm-touch` targets automatically, shows `"Auto-detected"` badges in `Signals`, and supports per-signal manual overrides.
  5. **Screen Reader Support (`App.tsx`, `MorphSidebar.tsx`):** Added a `"Skip to main content"` link, semantic landmarks (`header`, `nav`, `main#main-content`, `aside`), an `aria-live="polite"` morph announcement region, and automatic keyboard focus to the first workflow step (`[data-workflow-step="0"]`) after user morphs.
- **Step 8D (Complete — Additive Stateful Workflows):**
  1. **Workflow Engine (`src/store/workflowStore.ts`, `MorphSidebar.tsx`, `SubHeaderBar.tsx`):** Added `FAILURE_WORKFLOW_STAGES` (`Detect`, `Root Cause`, `Related Events`, `Resolve`) for `investigate_failures` with stage tracking, `Next` advancement, completed checkmarks, and stage-specific contextual controls (`Select Retryable`, `Mark root cause`, `Replay Failed Webhooks`, `Retry selected`, `Escalate`, `Resolve Incident`).
  2. **Real Actions & Undo (`workflowStore.ts`, `FailedTransactionsWidget.tsx`, `SlaIncidentsWidget.tsx`, `WebhookDeliveryWidget.tsx`, `ErrorRateWidget.tsx`):** Controls mutate live mock widget state (`Retried ✓` / `Escalated` transaction statuses, marked root cause banner, replayed webhook queues, and resolved SLA incident with error-rate recovery to `0.04%`), with toast notifications and single-click `Undo action`.
  3. **Resume Persistence (`workflowStore.ts`, `ResumeWorkflowBanner.tsx`, `App.tsx`):** Persists workflow stage, selected rows, and draft investigation notes in `localStorage` (`webmorph_workflow_v1`) inside `try/catch` blocks so reloading displays `"Resume your investigation at <Stage>?"` with `Resume` and `Discard` actions.

---

## Final Verification Status

- `npm run build` (`tsc -b && vite build`): Verified cleanly after Step 8D edits.
- `npm run lint` (`oxlint`): Verified cleanly with 0 warnings and 0 errors.
