# WebMorph — Handoff Documentation

## Overview

**WebMorph** is an adaptive payments-operations dashboard built with React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Zustand, Framer Motion, and Lucide icons.

- **Steps 1–7 (Complete):** 20 payments-ops widgets, `WIDGET_REGISTRY`, rule engine + Gemini `/api/intent` with 3s fallback, `morphStore` + `feedbackStore`, slim 64px `TopCommandBar`, unified `RightDrawer`, auto-hiding `SubHeaderBar`, bottom-docked 28px `MorphTimeline`, sticky sidebar & step-progress bar, dense masonry layout, Focus Mode (`F`), Onboarding Tour, `Ctrl+K` Command Palette, `?` Shortcuts, Presenter Mode (`Demo`), Voice Input, Personas, and Share URL.
- **Step 8A (Complete — Additive Demo-Focused Features):**
  1. **Presenter Mode (`PresenterMode.tsx`):** Already present via the `Demo` button in `TopCommandBar.tsx` with scripted intent/signal playback, live captions, Pause, Skip, and Stop controls.
  2. **Incident Simulator (`src/store/simulationStore.ts`, `IncidentAlertBanner.tsx`, `ErrorRateWidget.tsx`):** `"Simulate incident"` inside the new **`Lab` (`I`)** tab of `RightDrawer.tsx` ramps live 5xx error rates over ~5s past the `0.50%` SLA threshold, sets `urgency` to `'high'`, and shows a non-blocking banner (`"Error rate crossed the SLA. Switch to incident mode?"`) with **Accept**, **Dismiss**, and **Resolve incident** controls.
  3. **Implicit Intent Detection (`src/store/interactionStore.ts`, `ImplicitIntentChip.tsx`, `WidgetShell.tsx`, `FailedTransactionsWidget.tsx`):** Tracks widget dwell time (`> 8s`), row/card clicks (`3+`), and repeated filter actions (`2+`). When threshold evidence accumulates, surfaces a non-blocking consent chip (`"Looks like you're investigating failures. Morph?"`) with evidence pills (`"Viewed Failed Transactions 12s, 4 clicks"`). Never auto-morphs without consent and never repeats the same suggestion consecutively.
  4. **Device Frame Switcher (`simulationStore.ts`, `RightDrawer.tsx`, `App.tsx`):** **Phone (`390px`) / Tablet (`768px`) / Desktop (`Full`)** toggle inside the `Lab` drawer tab renders the workspace inside a framed viewport and updates the `device` + `screenWidth` signals without resizing the browser window.
- **Step 9A (Complete — Landing Page, Routing & Design Foundation):**
  1. **Part 1 · Hash Router (`src/router.ts`, `src/RootRouter.tsx`, `src/main.tsx`, `LoginStubPage.tsx`, `NotFoundPage.tsx`):** Lightweight zero-dependency hash router supporting `#/` (landing), `#/login` (demo sign-in stub), `#/app` and `#/app/<page>` (existing workspace unchanged), and a friendly 404 screen for unknown routes.
  2. **Part 2 · Design Tokens & Typography (`src/index.css`, `index.html`):** Added hero ink (`#0E1016`), warm canvas (`#F7F6F2`), surface (`#FFFFFF`), sidebar (`#11131C`), border (`#E7E5DE`), text (`#14161F`), muted (`#6B7080`), accent (`#5B5BF0`), intent accents (`#F0556A`, `#F2A33A`, `#1FA67A`, `#7C5CFA`, `#1BA6C9`, `#5B5BF0`), 8px spacing scale, 14px card radius, soft shadows, 10% accent top-edge card tint, Plus Jakarta Sans + JetBrains Mono Google Fonts, and global `prefers-reduced-motion` safeguards.
  3. **Part 3 · Landing Page (`src/components/LandingPage.tsx`):** Full-page scroll-snap showcase at `#/` with sticky translucent navbar, top scroll-progress bar, desktop side dots, Framer Motion 20-tile-to-4-step hero morph preview, Problem comparison, 6 expected-output capability cards, 4 code-drawn How It Works diagrams, Live Demo CTA (`#/app`), live Proof metrics from engine/metadata, interactive 3-persona layout switcher (`Ops Engineer`, `Executive`, `Support Agent`), and footer with Honest Limits + `SNH-WD-02`.
- **Step 9B (Complete — Client-Side Demo Auth & Remembered Preferences):**
  1. **Part 1 · Split-Screen Login Page (`src/components/LoginPage.tsx`):** Dark ink + `#5B5BF0` brand panel on the left; interactive Email/Password form with show/hide password toggle, `"Remember me"`, Sign in / Create account toggle (name, email, password, preferred role), three `"Try a demo account"` buttons (`Ops Engineer`, `Executive`, `Support Agent`), `"Continue as guest"`, inline validation, loading state, and `"Demo login stored on this device only."` notice.
  2. **Part 2 · Auth Store (`src/store/authStore.ts`):** Client-side Zustand auth store with salted Web Crypto `SHA-256` password hashing stored in `localStorage` (`try/catch`), persistent sessions in `localStorage` (`Remember me`) or `sessionStorage` (tab-only), plus `signIn`, `signUp`, `signOut`, `continueAsGuest`, and `deleteAccount`.
  3. **Part 3 · Route Guard (`src/RootRouter.tsx`):** Guards `#/app` and `#/app/<page>` so unauthenticated visitors redirect to `#/login` and return to their requested route after sign-in; signed-in users visiting `#/login` go straight to `#/app`.
  4. **Part 4 · Per-User Namespaced Memory (`src/store/userMemoryStore.ts`, `WelcomeBackCard.tsx`, `feedbackStore.ts`, `morphStore.ts`, `App.tsx`):** Namespaces feedback weights, pins, hidden widget counts, persona, theme, voice language, accessibility, morph history, last intent, and onboarding-done flag by `userId` (`localStorage` for signed-in profiles, `sessionStorage` for guest). Displays `"Welcome back, <name>. Resume <last intent>?"` with **Resume** and **Start fresh** after sign-in.
  5. **Part 5 · Account Menu (`src/components/AccountMenu.tsx`, `TopCommandBar.tsx`):** Header dropdown with user initials avatar, name, persona badge, voice/locale selector, **Settings**, **Reset my learning**, **Delete local profile**, and **Sign out**.

---

## Final Verification Status

- `npm run build` (`tsc -b && vite build`): Verified cleanly after Step 9B edits.
- `npm run lint` (`oxlint`): Verified cleanly with 0 warnings and 0 errors.
