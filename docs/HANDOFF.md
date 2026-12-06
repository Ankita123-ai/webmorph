# WebMorph — Handoff Documentation

## Overview

**WebMorph** is an adaptive payments-operations dashboard built with React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Zustand, Framer Motion, and Lucide icons.

- **Steps 1–8A (Complete):** 20 payments-ops widgets, `WIDGET_REGISTRY`, rule engine + Gemini `/api/intent` with 3s fallback, `morphStore` + `feedbackStore` + `simulationStore` + `interactionStore`, slim 64px `TopCommandBar`, unified `RightDrawer`, auto-hiding `SubHeaderBar`, bottom-docked 28px `MorphTimeline`, sticky sidebar & step-progress bar, dense masonry layout, Focus Mode (`F`), Onboarding Tour, `Ctrl+K` Command Palette, `?` Shortcuts, Presenter Mode (`Demo`), Voice Input, Personas, Share URL, Incident Simulator, Implicit Intent detection, and Device Frame Switcher.
- **Step 8B (Complete — Additive Explainability & Proof):**
  1. **Morph Diff (`src/store/explainabilityStore.ts`, `RightDrawer` `"Diff"` (`M`) tab, `WidgetShell.tsx`):** Subscribes to `morphStore` transitions, fires a concise diff toast (`+shown, -hidden, moved`), highlights newly shown/moved widgets for 2 seconds with an accent outline, and lists shown, hidden, moved (`oldPosition → newPosition`), density, navigation, and controls before/after inside the `Diff` tab.
  2. **Why Not (`RightDrawer` `"Why"` (`W`) tab):** Adds a `"Why isn't X shown?"` search input filtering all hidden widgets, showing each hidden widget's score breakdown (`base + intent + urgency + feedback`) and plain-English gap to the visible cutoff.
  3. **Lock Layout (`explainabilityStore.ts`, `TopCommandBar.tsx`):** Visible Lock/Unlock toggle icon in the top bar (and `Panels` menu) that pauses automatic morphs, presenter playback, and implicit/SLA switch suggestions while mid-task.
  4. **Evaluation Panel (`src/engine/evalCases.ts`, `src/components/EvalPanelContent.tsx`, `RightDrawer` `"Eval"` (`E`) tab):** Stores 30 editable labeled test utterances (5 per intent including paraphrases and ambiguous queries). Clicking `"Run evaluation"` computes overall accuracy %, per-intent accuracy, confusion table, average confidence, average detection latency (ms), visible/hidden %, estimated clicks saved, and cognitive load (`visibleWidgets * densityWeight`).

---

## Final Verification Status

- `npm run build` (`tsc -b && vite build`): Verified cleanly after Step 8B edits.
- `npm run lint` (`oxlint`): Verified cleanly with 0 warnings and 0 errors.
