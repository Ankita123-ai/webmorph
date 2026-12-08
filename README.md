# WebMorph — Intent-Driven Adaptive Payments Operations Dashboard

**WebMorph** is a payments-operations workspace whose interface **restructures itself** — hierarchy, arrangement, navigation, interaction sequence, density, theme accent, and controls — based on inferred user intent and live context signals, rather than merely resizing a static grid.

<img width="1892" height="842" alt="Screenshot 2026-12-08 231633" src="https://github.com/user-attachments/assets/446ee0c4-bac6-42e1-a3cc-6bb84a8d8dd9" />
---

## Overview

Traditional operational dashboards force engineers, executives, and support agents to navigate deep menus, apply repetitive filters, and hunt through 20+ widgets regardless of the task at hand. WebMorph solves this by separating **widget capabilities** (`WIDGET_REGISTRY`) from **layout synthesis** (`LayoutSpec`):

- In **Full Dashboard** mode, all 20 payments-operations widgets render in a dense, gap-free masonry grid.
- When the user enters a goal (e.g., *"Investigate failed transactions"*, *"Fraud right now"*, *"Executive summary"*), WebMorph infers intent (via Gemini `/api/intent` with a 3-second rule-engine fallback), adapts to 7 live context signals, and **morphs** the workspace into an ordered step-by-step workflow with Framer Motion layout transitions.

---

## Screenshots

| Full Dashboard (20-Widget Masonry Baseline) | Morphed Failure Investigation Workflow |
<img width="1917" height="862" alt="Screenshot 2026-12-08 231837" src="https://github.com/user-attachments/assets/8d24513d-2d2b-4e2c-9de3-096ef5bcce9a" />

| Before / After Side-by-Side Compare | Context Signals, Why Panel & Light Theme |

---


## Mapping to SNH-WD-02 Expected Outputs

| SNH-WD-02 Expected Output | How WebMorph Implements It |
|---|---|
| **1. Intent Inference & Context Modeling** | Hybrid inference via `/api/intent` (Gemini REST API, 3s timeout) + deterministic `detectIntent()` rule engine (`src/engine/ruleEngine.ts`), evaluating 7 context signals (`task`, `device`, `screenSpace`, `interactionHistory`, `urgency`, `workflowStage`, `accessibility`) with live `window.resize` tracking and `"AI"` / `"Rules (offline)"` provenance badge. |
| **2. Structural UI Morphing (Not Just CSS Resizing)** | `MorphRenderer.tsx` uses `LayoutSpec` to reorganize **hierarchy** (`flow` vs `secondary` vs `hidden`), **navigation** (`MorphSidebar` rebuilt from `spec.navigation`), **interaction sequence** (numbered workflow steps with directional arrows or mobile Back/Next stepper), **density** (`compact` / `focused` / `expanded` mapped to `supportedSizes`), and **controls** (`ControlsBar` rebuilt from `spec.controls`), animated via Framer Motion `LayoutGroup` + `AnimatePresence`. |
| **3. Multi-Persona & Accessibility Adaptation** | Persona switcher (`Ops Engineer`, `Executive`, `Support Agent`) alters workflow steps, density, and controls for the same intent. **Accessibility Mode** enables large text, high contrast, single-column layout, instant transitions, visible focus outlines, and keyboard arrow navigation (`↑`/`↓`/`Home`/`End`) on sidebar steps. |
| **4. User Feedback & Continuous Learning** | Per-widget **Pin**, **Hide**, and **Not useful** buttons, whole-layout **Thumbs Up / Down**, and **"Did we get it right?"** accuracy checks persist per-intent weight adjustments in `localStorage` (`src/store/feedbackStore.ts`) and live-recompute widget ranking (`finalScore = baseWeight + intentMatch + urgencyBoost + userFeedback`). |
| **5. Transparency, Explainability & Control** | **"Why this layout?"** panel displays intent, confidence, `reasons[]`, active persona/signals, and full per-widget score breakdowns. **Adaptation Log** records plain-English explanations. **Morph Timeline** provides clickable layout history with **Undo / Redo** (`Ctrl+Z` / `Ctrl+Shift+Z`), plus **Before / After** side-by-side comparison and **Reset learning**. |
| **6. Measurable Efficiency & Usability Polish** | **Clicks Saved Counter** compares static multi-menu click paths against WebMorph paths with a running session total. Includes **Presenter Mode** (`Demo`), **Web Speech Voice Input**, `Ctrl+K` fuzzy **Command Palette**, `?` **Keyboard Shortcuts**, 4-step **Guided Onboarding Tour**, **Metrics Strip**, and **Share Layout** URL encoding/restoration. |

<img width="1917" height="862" alt="Screenshot 2026-12-08 232847" src="https://github.com/user-attachments/assets/22c2aaaf-579d-4995-bdcc-63443f9ecddb" />

<img width="1917" height="863" alt="Screenshot 2026-12-08 232921" src="https://github.com/user-attachments/assets/f3db29a5-805e-4a65-9cb1-05783cb78a0d" />

<img width="1916" height="858" alt="Screenshot 2026-12-08 232801" src="https://github.com/user-attachments/assets/a00b7b9b-a05f-415b-b1ca-a239a0bb0c6b" />

<img width="1917" height="865" alt="Screenshot 2026-12-08 233011" src="https://github.com/user-attachments/assets/604b294e-979b-41a1-b666-3d608c869d53" />

<img width="1917" height="847" alt="Screenshot 2026-12-08 233056" src="https://github.com/user-attachments/assets/334492a3-180c-444e-bf97-e32b8040d7e9" />

<img width="1917" height="870" alt="Screenshot 2026-12-08 233126" src="https://github.com/user-attachments/assets/94d69e9e-2f2f-496f-a2e9-8cfeab739ed2" />

<img width="1917" height="870" alt="Screenshot 2026-12-08 233126" src="https://github.com/user-attachments/assets/55529bb1-4c84-4d98-9e7c-50d7a5d6686b" />

---

## Architecture

### 1. Widget Registry (`src/registry/widgetRegistry.ts`)
Defines 20 payments-operations widgets (`revenue-trend`, `failed-transactions`, `error-rate-chart`, `fraud-alerts`, `refunds-queue`, `settlement-status`, `gateway-latency`, `top-merchants`, `chargebacks-disputes`, `auth-approval-rate`, `payment-methods-mix`, `retry-recovery`, `webhook-delivery`, `currency-fx-exposure`, `decline-reasons`, `acquirer-routing`, `three-ds-challenge`, `reserve-liquidity`, `sla-incidents`, `kyc-underwriting`). Each entry declares `id`, `title`, `component`, `tags[]`, `supportedSizes` (`["compact", "standard", "expanded"]`), and `baseWeight` (`0–1`).

### 2. Intent Engine (`src/engine/`)
- `types.ts`: Defines `LayoutSpec`, `ContextSignals`, `WidgetScoreBreakdown`, and plain TypeScript runtime type guards.
- `intents.ts`: Defines 6 core intents (`investigate_failures`, `review_revenue`, `fraud_response`, `process_refunds`, `settlement_check`, `executive_summary`) with keyword lists, base specs, and per-role variations.
- `intentMetadata.ts`: Defines intent accent colors (`INTENT_ACCENT_MAP`), static-vs-WebMorph click paths (`CLICK_COMPARISONS`), and next-intent suggestions (`NEXT_INTENT_SUGGESTIONS`).
- `ruleEngine.ts`: Implements `detectIntent()` and `buildLayoutSpecForIntent()`, applying signal rules and ranking every widget via:
  ```text
  finalScore = baseWeight + intentMatch + urgencyBoost + userFeedback
  ```

### 3. State & Feedback Stores (`src/store/`)
- `morphStore.ts`: Zustand store managing `currentSpec`, `signals`, `timeline` (with Undo/Redo), `sessionClicksSaved`, `analyzing` state, `lowConfidenceQuery`, `toasts`, `compareMode`, `a11yMode`, `theme`, `inferenceSource`, and URL query serialization (`buildShareUrl` / `readInitialFromUrl`).
- `feedbackStore.ts`: Zustand store persisting per-widget, per-intent weight adjustments, pins, counts, layout votes, and plain-English `adaptationLog` entries in `localStorage` wrapped in `try/catch`.

### 4. Adaptive Renderer & Shell (`src/components/`)
- `TopCommandBar.tsx` + `CommandPalette.tsx`: Inline command input, Web Speech microphone button, `Ctrl+K` fuzzy palette, persona switcher, Demo trigger, Help menu, Accessibility Mode, and Light/Dark theme toggle.
- `MorphRenderer.tsx`: Framer Motion `<LayoutGroup>` + `<AnimatePresence>` renderer switching seamlessly between balanced 3-column masonry (`full_dashboard`), ordered step-by-step desktop workflows + side rail, 1-column accessibility stacks, and mobile single-step Back/Next views.
- `ContextSignalsPanel.tsx`, `WhyThisLayoutPanel.tsx`, `AdaptationLogPanel.tsx`, `BeforeAfterCompare.tsx`, `MorphTimeline.tsx`, `PresenterMode.tsx`, `OnboardingTour.tsx`, `DeveloperDrawer.tsx`.

### 5. Serverless AI Endpoint (`api/intent.ts`)
Vercel Web Standard `POST(request: Request)` handler that forwards `{ text, signals }` to the Gemini REST API using `process.env.GEMINI_API_KEY` and `process.env.GEMINI_MODEL`, validates `{ intent, confidence, reasons }` manually, and returns structured JSON (never logging or returning secrets). Frontend calls `/api/intent` with a 3-second timeout and silently falls back to `detectIntent()` if offline or invalid.

<img width="1261" height="622" alt="Screenshot 2026-12-08 232240" src="https://github.com/user-attachments/assets/281c1c04-4711-4d97-bf09-47d419d338ce" />


## Setup & Local Development

1. **Install dependencies** (already pre-installed in this workspace):
   ```bash
   npm install
   ```
2. **Optional — Enable Server-Side Gemini AI Mode**:
   Copy `.env.example` to `.env.local` and supply your Gemini API key:
   ```bash
   cp .env.example .env.local
   ```
   Variables:
   - `GEMINI_API_KEY`: Server-side Google Gemini API key used by `api/intent.ts`
   - `GEMINI_MODEL`: Gemini model identifier (default: `gemini-2.5-flash`)

   *(When running locally with `npm run dev` without Vercel serverless functions, WebMorph automatically falls back to the offline rule engine and displays the `Rules (offline)` badge.)*

3. **Run development server, build, and lint**:
   ```bash
   npm run dev
   npm run build
   npm run lint
   ```

---

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) + CSS Design Tokens (`Inter` & `JetBrains Mono`)
- **Animations:** Framer Motion (`LayoutGroup`, `AnimatePresence`, `MotionConfig`)
- **State:** Zustand + `localStorage` persistence
- **Charts & Icons:** Recharts + Lucide React
- **AI Serverless Function:** Vercel Web Standard `Request`/`Response` + Google Gemini REST API
- **Linting:** Oxlint
---

## Honest limits

All data is mock data. Nothing connects to a real payments system
Actions are simulated. Buttons such as Retry Eligible Batch change demo state, not a real gateway
The AI step only classifies the goal. <!-- CONFIRM: keep only if api/intent.ts returns an intent that the rule engine then turns into the layout --> The layout itself comes from the deterministic engine, so it is always valid. If the function is unreachable, slow or returns something unknown, the rule engine takes over
No accounts or server database. Feedback, history and preferences are stored in this browser only
Intent coverage is six built-in intents. Goals outside them fall back to the full dashboard

## Future work

A live data connection, accounts and team roles, more task types, importing a team's own data, and a server-side store so learned preferences follow a user across devices.
