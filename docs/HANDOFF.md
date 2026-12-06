# WebMorph — Handoff Documentation

## Overview

**WebMorph** is an adaptive payments-operations dashboard built with React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Zustand, Framer Motion, and Lucide icons.

- **Step 1 (Complete):** 20 payments-ops widgets, `WIDGET_REGISTRY`, and baseline Full Dashboard grid.
- **Step 2 (Complete):** Rule-based intent inference engine (`src/engine/`), `ContextSignals` adaptation, and Zustand state store (`src/store/morphStore.ts`).
- **Step 3 (Complete):** Adaptive app shell and Framer Motion layout-morphing renderer (`TopCommandBar`, `MorphSidebar`, `ControlsBar`, `MorphRenderer`, `WhyThisLayoutPanel`, `DeveloperDrawer`).
- **Step 4 (Complete):** Per-widget (`Pin`, `Hide`, `Not useful`) and whole-layout (`ThumbsUp`/`ThumbsDown`) user feedback loop (`src/store/feedbackStore.ts`), persisted in `localStorage`, integrated into widget ranking (`finalScore = baseWeight + intentMatch + urgencyBoost + userFeedback`), plus `AdaptationLogPanel`, score breakdown table, and `"Reset learning"`.
- **Step 5 (Complete):** 7-Factor Context Signals Panel (with live `window.resize` screen-space tracking), Clicks Saved Counter, Morph Timeline with Undo/Redo (`Ctrl+Z` / `Ctrl+Shift+Z`), Before/After Compare, Accessibility Mode (with keyboard step navigation), and Next-Intent Suggestions.
- **Step 6A (Complete):** Visual design overhaul with CSS tokens (`#0B0D12` bg, `#12151C` surface, `#1F2430` border, `#E6E8EE` text, `#8B93A7` muted), Google Fonts (`Inter` + `JetBrains Mono`), 300ms intent accent theming (`--accent`) + header radial glow, dense gap-free masonry Full Dashboard grid, and Light/Dark theme toggle respecting `prefers-color-scheme`.
- **Step 6B (Complete):** First-visit 4-step Guided Tour (`OnboardingTour.tsx`), full fuzzy-search `Ctrl+K` Command Palette (`CommandPalette.tsx`), `?` Keyboard Shortcuts overlay (`ShortcutsModal.tsx`), `"Analyzing intent..."` meter (`AnalyzingBanner.tsx`), `aria-live` action toasts (`ToastContainer.tsx`), friendly low-confidence banner (`LowConfidenceBanner.tsx`), mobile sticky Back/Next nav (`MobileStickyNav.tsx`), and responsive pass (`360px`, `768px`, `1280px`).
- **Step 6C (Complete):** Presenter Mode (`PresenterMode.tsx`), Voice Input (`TopCommandBar.tsx`), Personas (`Ops Engineer`, `Executive`, `Support Agent`), Intent Confidence & `"Did we get it right?"` prompt (`ConfidenceVerifyBanner.tsx`), Live Metrics Strip (`MetricsStrip.tsx`), and Share Layout URL encoding/restoration (`ControlsBar.tsx`, `morphStore.ts`).
- **Step 6D (Complete):** Real Gemini AI intent inference (`api/intent.ts`) with 3-second client timeout, `buildLayoutSpecForIntent()` builder, silent rule-engine fallback, `"AI"` / `"Rules (offline)"` badge, and `.env.example`.
- **Step 6E (Complete — Final QA):**
  - Audited all `localStorage` usage (`feedbackStore.ts` and `App.tsx`) — every read, write, and remove is wrapped in `try/catch`.
  - Added `minWidth={0} minHeight={0}` to all Recharts `<ResponsiveContainer>` instances (`ErrorRateWidget`, `GatewayLatencyWidget`, `RetryRecoveryWidget`, `RevenueTrendWidget`) to prevent zero-dimension console warnings during layout morphs.
  - Added outside-click and `Escape` dismissal to the `TopCommandBar` Help menu, `min-w-0 overflow-hidden` on `WidgetShell` cards, mobile `pr-28 sm:pr-36` command input padding at `360px`, and reduced-motion `scrollIntoView` handling in `MorphSidebar` and `OnboardingTour`.
  - Authored `README.md` with overview, screenshot placeholders, SNH-WD-02 expected-output mapping, architecture, setup, and tech stack.

---

## Environment Variables (`.env.example`)

| Variable | Description | Default |
|---|---|---|
| `GEMINI_API_KEY` | Google Gemini API key used server-side by `api/intent.ts` (never logged or returned) | *(required for AI mode)* |
| `GEMINI_MODEL` | Gemini model ID for `generateContent` | `gemini-2.5-flash` |

---

## Final Verification Status

- `npm run build` (`tsc -b && vite build`): Verified after Step 6E edits.
- `npm run lint` (`oxlint`): Verified after Step 6E edits.
- `api/intent.ts` strict TypeScript check: Verified cleanly.
