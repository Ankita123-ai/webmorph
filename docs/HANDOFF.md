# WebMorph — Handoff Documentation

## Overview

**WebMorph** is an adaptive payments-operations dashboard built with React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Zustand, Framer Motion, and Lucide icons.

- **Steps 1–7 (Complete):** 20 payments-ops widgets, `WIDGET_REGISTRY`, rule engine + Gemini `/api/intent` with 3s fallback, `morphStore` + `feedbackStore`, slim 64px `TopCommandBar`, unified `RightDrawer`, auto-hiding `SubHeaderBar`, bottom-docked 28px `MorphTimeline`, sticky sidebar & step-progress bar, dense masonry layout, Focus Mode (`F`), Onboarding Tour, `Ctrl+K` Command Palette, `?` Shortcuts, Presenter Mode (`Demo`), Voice Input, Personas, and Share URL.
- **Step 8A (Complete — Additive Demo-Focused Features):**
  1. **Presenter Mode (`PresenterMode.tsx`):** Already present via the `Demo` button in `TopCommandBar.tsx` with scripted intent/signal playback, live captions, Pause, Skip, and Stop controls.
  2. **Incident Simulator (`src/store/simulationStore.ts`, `IncidentAlertBanner.tsx`, `ErrorRateWidget.tsx`):** `"Simulate incident"` inside the new **`Lab` (`I`)** tab of `RightDrawer.tsx` ramps live 5xx error rates over ~5s past the `0.50%` SLA threshold, sets `urgency` to `'high'`, and shows a non-blocking banner (`"Error rate crossed the SLA. Switch to incident mode?"`) with **Accept**, **Dismiss**, and **Resolve incident** controls.
  3. **Implicit Intent Detection (`src/store/interactionStore.ts`, `ImplicitIntentChip.tsx`, `WidgetShell.tsx`, `FailedTransactionsWidget.tsx`):** Tracks widget dwell time (`> 8s`), row/card clicks (`3+`), and repeated filter actions (`2+`). When threshold evidence accumulates, surfaces a non-blocking consent chip (`"Looks like you're investigating failures. Morph?"`) with evidence pills (`"Viewed Failed Transactions 12s, 4 clicks"`). Never auto-morphs without consent and never repeats the same suggestion consecutively.
  4. **Device Frame Switcher (`simulationStore.ts`, `RightDrawer.tsx`, `App.tsx`):** **Phone (`390px`) / Tablet (`768px`) / Desktop (`Full`)** toggle inside the `Lab` drawer tab renders the workspace inside a framed viewport and updates the `device` + `screenWidth` signals without resizing the browser window.

---

## Final Verification Status

- `npm run build` (`tsc -b && vite build`): Verified cleanly after Step 8A edits.
- `npm run lint` (`oxlint`): Verified cleanly with 0 warnings and 0 errors.
