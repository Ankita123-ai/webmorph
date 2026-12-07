import { create } from 'zustand';
import type { AccessibilityMode, LayoutSpec, UserRole } from '../engine/types';
import type { AuthSession } from './authStore';
import {
  EMPTY_FEEDBACK_DATA,
  useFeedbackStore,
  type PersistedFeedbackData,
} from './feedbackStore';
import { useMorphStore, type TimelineEntry } from './morphStore';

const USER_MEMORY_PREFIX = 'webmorph_user_memory_v1:';
const GUEST_MEMORY_KEY = 'webmorph_guest_memory_v1';

export type PreferredLanguage = 'en-US' | 'en-IN' | 'hi-IN' | 'kn-IN';

export interface UserPersistedMemory {
  feedback: PersistedFeedbackData;
  role: UserRole;
  theme: 'dark' | 'light';
  themeManualOverride: boolean;
  language: PreferredLanguage;
  a11yMode: boolean;
  accessibility: AccessibilityMode;
  history: LayoutSpec[];
  timeline: TimelineEntry[];
  timelineIndex: number;
  lastIntent: string;
  lastIntentLabel: string;
  lastQuery: string;
  onboardingDone: boolean;
}

export interface WelcomeBackPrompt {
  userId: string;
  name: string;
  intent: string;
  intentLabel: string;
  query: string;
  savedTimeline: TimelineEntry[];
  savedTimelineIndex: number;
  savedHistory: LayoutSpec[];
}

interface UserMemoryState {
  activeSession: AuthSession | null;
  language: PreferredLanguage;
  onboardingDone: boolean;
  welcomeBackPrompt: WelcomeBackPrompt | null;
  setLanguage: (language: PreferredLanguage) => void;
  markOnboardingDone: () => void;
  resumeLastIntent: () => void;
  startFreshSession: () => void;
}

let isHydrating = false;

function readStorageMemory(session: AuthSession): UserPersistedMemory | null {
  try {
    const raw = session.isGuest
      ? window.sessionStorage.getItem(GUEST_MEMORY_KEY)
      : window.localStorage.getItem(`${USER_MEMORY_PREFIX}${session.userId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserPersistedMemory>;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      feedback: parsed.feedback ?? EMPTY_FEEDBACK_DATA,
      role: parsed.role ?? session.role,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      themeManualOverride: Boolean(parsed.themeManualOverride),
      language: parsed.language ?? 'en-US',
      a11yMode: Boolean(parsed.a11yMode),
      accessibility: parsed.accessibility ?? 'none',
      history: Array.isArray(parsed.history) ? parsed.history : [],
      timeline: Array.isArray(parsed.timeline) ? parsed.timeline : [],
      timelineIndex: typeof parsed.timelineIndex === 'number' ? parsed.timelineIndex : 0,
      lastIntent: parsed.lastIntent ?? 'full_dashboard',
      lastIntentLabel: parsed.lastIntentLabel ?? 'Full Dashboard',
      lastQuery: parsed.lastQuery ?? '',
      onboardingDone: Boolean(parsed.onboardingDone),
    };
  } catch {
    return null;
  }
}

function writeStorageMemory(session: AuthSession, data: UserPersistedMemory): void {
  try {
    const serialized = JSON.stringify(data);
    if (session.isGuest) {
      window.sessionStorage.setItem(GUEST_MEMORY_KEY, serialized);
    } else {
      window.localStorage.setItem(`${USER_MEMORY_PREFIX}${session.userId}`, serialized);
    }
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

function captureSnapshot(
  memoryState: Pick<UserMemoryState, 'language' | 'onboardingDone' | 'welcomeBackPrompt'>,
): UserPersistedMemory {
  const fb = useFeedbackStore.getState();
  const morph = useMorphStore.getState();
  const pending = memoryState.welcomeBackPrompt;
  const keepPendingIntent =
    Boolean(pending) && morph.currentSpec.intent === 'full_dashboard';

  return {
    feedback: {
      adjustments: fb.adjustments,
      pinned: fb.pinned,
      counts: fb.counts,
      layoutVotes: fb.layoutVotes,
      adaptationLog: fb.adaptationLog,
    },
    role: morph.signals.role,
    theme: morph.theme,
    themeManualOverride: morph.themeManualOverride,
    language: memoryState.language,
    a11yMode: morph.a11yMode,
    accessibility: morph.signals.accessibility,
    history: (keepPendingIntent && pending ? pending.savedHistory : morph.history).slice(-12),
    timeline: (keepPendingIntent && pending ? pending.savedTimeline : morph.timeline).slice(-15),
    timelineIndex:
      keepPendingIntent && pending ? pending.savedTimelineIndex : morph.timelineIndex,
    lastIntent:
      keepPendingIntent && pending ? pending.intent : morph.currentSpec.intent,
    lastIntentLabel:
      keepPendingIntent && pending ? pending.intentLabel : morph.currentSpec.label,
    lastQuery: keepPendingIntent && pending ? pending.query : morph.lastInput,
    onboardingDone: memoryState.onboardingDone,
  };
}

export const useUserMemoryStore = create<UserMemoryState>((set, get) => ({
  activeSession: null,
  language: 'en-US',
  onboardingDone: false,
  welcomeBackPrompt: null,

  setLanguage: (language) => {
    set({ language });
    const { activeSession, onboardingDone, welcomeBackPrompt } = get();
    if (activeSession) {
      writeStorageMemory(
        activeSession,
        captureSnapshot({ language, onboardingDone, welcomeBackPrompt }),
      );
    }
  },

  markOnboardingDone: () => {
    set({ onboardingDone: true });
    const { activeSession, language, welcomeBackPrompt } = get();
    if (activeSession) {
      writeStorageMemory(
        activeSession,
        captureSnapshot({
          language,
          onboardingDone: true,
          welcomeBackPrompt,
        }),
      );
    }
  },

  resumeLastIntent: () => {
    const prompt = get().welcomeBackPrompt;
    if (!prompt) return;
    set({ welcomeBackPrompt: null });

    const morph = useMorphStore.getState();
    if (prompt.savedTimeline.length > 0) {
      morph.hydrateUserWorkspace({
        history: prompt.savedHistory,
        timeline: prompt.savedTimeline,
        timelineIndex: prompt.savedTimelineIndex,
        restoreActiveMorph: true,
      });
    } else if (prompt.query || prompt.intentLabel) {
      morph.submitIntent(prompt.query || prompt.intentLabel, { instant: true });
    }
    morph.addToast(`Resumed ${prompt.intentLabel}`, 'accent');

    const { activeSession, language, onboardingDone } = get();
    if (activeSession) {
      writeStorageMemory(
        activeSession,
        captureSnapshot({
          language,
          onboardingDone,
          welcomeBackPrompt: null,
        }),
      );
    }
  },

  startFreshSession: () => {
    set({ welcomeBackPrompt: null });
    const morph = useMorphStore.getState();
    morph.resetSpec();

    const { activeSession, language, onboardingDone } = get();
    if (activeSession) {
      writeStorageMemory(
        activeSession,
        captureSnapshot({
          language,
          onboardingDone,
          welcomeBackPrompt: null,
        }),
      );
    }
  },
}));

export function restoreUserMemory(
  session: AuthSession,
  options: { freshSignIn: boolean },
): void {
  isHydrating = true;
  try {
    const saved = readStorageMemory(session);
    if (!saved) {
      useFeedbackStore.getState().hydrateFeedback(EMPTY_FEEDBACK_DATA);
      useMorphStore.getState().hydrateUserWorkspace({
        role: session.role,
        a11yMode: false,
        accessibility: 'none',
        history: [],
        timeline: [],
        timelineIndex: 0,
        restoreActiveMorph: false,
      });
      useUserMemoryStore.setState({
        activeSession: session,
        language: 'en-US',
        onboardingDone: false,
        welcomeBackPrompt: null,
      });
      const freshSnap = captureSnapshot({
        language: 'en-US',
        onboardingDone: false,
        welcomeBackPrompt: null,
      });
      writeStorageMemory(session, freshSnap);
      return;
    }

    useFeedbackStore.getState().hydrateFeedback(saved.feedback);

    const hasResumableIntent =
      options.freshSignIn &&
      Boolean(saved.lastIntent) &&
      saved.lastIntent !== 'full_dashboard';

    useMorphStore.getState().hydrateUserWorkspace({
      role: saved.role,
      theme: saved.theme,
      themeManualOverride: saved.themeManualOverride,
      a11yMode: saved.a11yMode,
      accessibility: saved.accessibility,
      history: saved.history,
      timeline: saved.timeline,
      timelineIndex: saved.timelineIndex,
      restoreActiveMorph: !hasResumableIntent,
    });

    useUserMemoryStore.setState({
      activeSession: session,
      language: saved.language,
      onboardingDone: saved.onboardingDone,
      welcomeBackPrompt: hasResumableIntent
        ? {
            userId: session.userId,
            name: session.name,
            intent: saved.lastIntent,
            intentLabel: saved.lastIntentLabel,
            query: saved.lastQuery,
            savedTimeline: saved.timeline,
            savedTimelineIndex: saved.timelineIndex,
            savedHistory: saved.history,
          }
        : null,
    });
  } finally {
    isHydrating = false;
  }
}

export function clearActiveUserMemory(): void {
  isHydrating = true;
  try {
    useUserMemoryStore.setState({
      activeSession: null,
      welcomeBackPrompt: null,
    });
    useFeedbackStore.getState().hydrateFeedback(EMPTY_FEEDBACK_DATA);
    useMorphStore.getState().hydrateUserWorkspace({
      role: 'ops-engineer',
      a11yMode: false,
      accessibility: 'none',
      history: [],
      timeline: [],
      timelineIndex: 0,
      restoreActiveMorph: false,
    });
  } finally {
    isHydrating = false;
  }
}

export function deleteUserMemory(userId: string): void {
  try {
    window.localStorage.removeItem(`${USER_MEMORY_PREFIX}${userId}`);
  } catch {
    // Ignore storage errors
  }
}

let subscriptionsRegistered = false;
export function ensureUserMemorySubscriptions(): void {
  if (subscriptionsRegistered) return;
  subscriptionsRegistered = true;

  const persistCurrent = () => {
    if (isHydrating) return;
    const { activeSession, language, onboardingDone, welcomeBackPrompt } =
      useUserMemoryStore.getState();
    if (!activeSession) return;
    writeStorageMemory(
      activeSession,
      captureSnapshot({ language, onboardingDone, welcomeBackPrompt }),
    );
  };

  useFeedbackStore.subscribe(persistCurrent);
  useMorphStore.subscribe(persistCurrent);
}

ensureUserMemorySubscriptions();
