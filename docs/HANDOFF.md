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
- **Step 6D (Complete):** Real Gemini AI intent inference with safe rule-engine fallback:
  - **`api/intent.ts`**: Vercel Web Standard `POST(request: Request)` serverless handler that reads `{ text, signals }`, calls the Gemini REST API (`generateContent` with `responseMimeType: 'application/json'`) using `process.env.GEMINI_API_KEY` and `process.env.GEMINI_MODEL`, manually validates `{ intent, confidence, reasons }`, and returns `400`/`500`/`502` on invalid input/output without ever logging or returning the API key.
  - **Client Timeout & Fallback (`src/store/morphStore.ts`, `src/engine/ruleEngine.ts`)**: `submitIntent` calls `/api/intent` with a 3-second `AbortController` timeout. When valid, `buildLayoutSpecForIntent()` combines the AI-chosen `intent`, `confidence`, and `reasons` with the rule-engine layout builder (`applyContextSignals` + `applyFeedbackAndRanking`). On failure, timeout, or unknown intent, it silently falls back to `detectIntent()`.
  - **Source Badge (`src/components/TopCommandBar.tsx`)**: Displays `"AI"` when Gemini answered or `"Rules (offline)"` otherwise.

---

## Environment Variables (`.env.example`)

Copy `.env.example` to `.env.local` (for `vercel dev`) or set these in Vercel Project Settings:

| Variable | Description | Default |
|---|---|---|
| `GEMINI_API_KEY` | Google Gemini API key used server-side by `api/intent.ts` (never exposed to the client or returned in responses) | *(required for AI mode)* |
| `GEMINI_MODEL` | Gemini model ID for `generateContent` | `gemini-2.5-flash` |

---

## Verification Status

- `npm run build` (`tsc -b && vite build`): Verified cleanly after Step 6D edits.
- `npm run lint` (`oxlint`): Verified cleanly with 0 warnings and 0 errors.
