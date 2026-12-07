import { create } from 'zustand';
import { getClickComparison } from '../engine/intentMetadata';
import { buildLayoutSpecForIntent, detectIntent } from '../engine/ruleEngine';
import {
  classifyScreenSpace,
  isAccessibilityMode,
  isDeviceType,
  isUrgencyLevel,
  isUserRole,
  type AccessibilityMode,
  type ContextSignals,
  type LayoutDensity,
  type LayoutSpec,
  type UserRole,
} from '../engine/types';
import type { WidgetCategory } from '../types/widget';
import { useFeedbackStore, type FeedbackSnapshot } from './feedbackStore';

export interface TimelineEntry {
  id: string;
  timestamp: string;
  query: string;
  spec: LayoutSpec;
  signals: ContextSignals;
  activeStepIndex: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'accent' | 'success' | 'warning' | 'neutral';
  onUndo?: () => void;
}

export interface AnalyzingState {
  active: boolean;
  query: string;
  targetConfidence: number;
  targetLabel: string;
}

function getInitialWidth(): number {
  if (typeof window === 'undefined') return 1440;
  return window.innerWidth;
}

function getInitialTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

const INTENT_QUERY_PRESETS: Record<string, string> = {
  investigate_failures: 'Investigate failed transactions',
  fraud_response: 'Fraud right now',
  review_revenue: 'Review revenue and top merchants',
  process_refunds: 'Process urgent refunds queue',
  settlement_check: 'Check ACH settlement and liquidity float',
  executive_summary: 'Executive summary',
};

function readInitialFromUrl(): {
  signals: ContextSignals;
  query: string;
} {
  const width = getInitialWidth();
  const baseSignals: ContextSignals = {
    device: width < 768 ? 'mobile' : width < 1100 ? 'tablet' : 'desktop',
    urgency: 'medium',
    accessibility: 'none',
    role: 'ops-engineer',
    screenWidth: width,
    screenSpace: classifyScreenSpace(width),
  };

  if (typeof window === 'undefined') {
    return { signals: baseSignals, query: '' };
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const device = params.get('device');
    const urgency = params.get('urgency');
    const a11y = params.get('a11y');
    const role = params.get('role');
    const q = params.get('q') ?? '';
    const intentParam = params.get('intent') ?? '';

    if (isDeviceType(device)) baseSignals.device = device;
    if (isUrgencyLevel(urgency)) baseSignals.urgency = urgency;
    if (isAccessibilityMode(a11y)) baseSignals.accessibility = a11y;
    if (isUserRole(role)) baseSignals.role = role;

    const restoredQuery = q || INTENT_QUERY_PRESETS[intentParam] || '';
    return { signals: baseSignals, query: restoredQuery };
  } catch {
    return { signals: baseSignals, query: '' };
  }
}

export function buildShareUrl(
  spec: LayoutSpec,
  lastInput: string,
  signals: ContextSignals,
): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  url.searchParams.set('intent', spec.intent);
  if (lastInput.trim()) {
    url.searchParams.set('q', lastInput.trim());
  } else if (INTENT_QUERY_PRESETS[spec.intent]) {
    url.searchParams.set('q', INTENT_QUERY_PRESETS[spec.intent]);
  } else {
    url.searchParams.delete('q');
  }
  url.searchParams.set('device', signals.device);
  url.searchParams.set('urgency', signals.urgency);
  url.searchParams.set('a11y', signals.accessibility);
  url.searchParams.set('role', signals.role);
  return url.toString();
}

const initialUrlState = readInitialFromUrl();
const initialTheme = getInitialTheme();
export const DEFAULT_CONTEXT_SIGNALS: ContextSignals = initialUrlState.signals;

interface MorphState {
  currentSpec: LayoutSpec;
  signals: ContextSignals;
  history: LayoutSpec[];
  timeline: TimelineEntry[];
  timelineIndex: number;
  lastInput: string;
  activeStepIndex: number;
  activeCategoryFilter: WidgetCategory | 'all';
  actionFeedback: string | null;
  sessionClicksSaved: number;
  compareMode: boolean;
  a11yMode: boolean;
  theme: 'dark' | 'light';
  themeManualOverride: boolean;
  analyzing: AnalyzingState | null;
  lowConfidenceQuery: string | null;
  toasts: ToastMessage[];
  commandInputDraft: string;
  accuracyAnsweredForTimelineId: string | null;
  inferenceSource: InferenceSource;
  setCommandInputDraft: (text: string) => void;
  markAccuracyAnswered: () => void;
  submitIntent: (text: string, options?: { instant?: boolean }) => LayoutSpec;
  setSignals: (partial: Partial<ContextSignals>) => void;
  updateScreenWidth: (width: number) => void;
  recomputeWithFeedback: () => void;
  resetSpec: () => void;
  setActiveStepIndex: (index: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setCategoryFilter: (category: WidgetCategory | 'all') => void;
  triggerControl: (controlLabel: string) => void;
  jumpToTimeline: (index: number) => void;
  undoMorph: () => void;
  redoMorph: () => void;
  toggleCompareMode: () => void;
  toggleA11yMode: () => void;
  toggleTheme: () => void;
  setDensity: (density: LayoutDensity) => void;
  syncSystemTheme: (theme: 'dark' | 'light') => void;
  clearLowConfidence: () => void;
  addToast: (text: string, tone?: ToastMessage['tone'], onUndo?: () => void) => void;
  dismissToast: (id: string) => void;
  hydrateUserWorkspace: (payload: {
    role?: UserRole;
    theme?: 'dark' | 'light';
    themeManualOverride?: boolean;
    a11yMode?: boolean;
    accessibility?: AccessibilityMode;
    history?: LayoutSpec[];
    timeline?: TimelineEntry[];
    timelineIndex?: number;
    restoreActiveMorph?: boolean;
  }) => void;
}

function readFeedbackSnapshot(): FeedbackSnapshot {
  const { adjustments, pinned, counts, layoutVotes } = useFeedbackStore.getState();
  return { adjustments, pinned, counts, layoutVotes };
}

function makeTimelineEntry(
  query: string,
  spec: LayoutSpec,
  signals: ContextSignals,
  activeStepIndex: number,
): TimelineEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toTimeString().slice(0, 8),
    query,
    spec,
    signals: { ...signals },
    activeStepIndex,
  };
}

export type InferenceSource = 'ai' | 'rules';

interface AiIntentPayload {
  intent: string;
  confidence: number;
  reasons: string[];
}

function isValidAiIntentPayload(value: unknown): value is AiIntentPayload {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.intent === 'string' &&
    typeof record.confidence === 'number' &&
    Number.isFinite(record.confidence) &&
    record.confidence >= 0 &&
    record.confidence <= 1 &&
    Array.isArray(record.reasons) &&
    record.reasons.every((r) => typeof r === 'string')
  );
}

async function fetchAiIntentWithTimeout(
  text: string,
  signals: ContextSignals,
  timeoutMs = 3000,
): Promise<AiIntentPayload | null> {
  if (typeof fetch === 'undefined') return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch('/api/intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, signals }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const json: unknown = await res.json();
    if (!isValidAiIntentPayload(json)) return null;
    return json;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

let analyzeTimer: ReturnType<typeof setTimeout> | null = null;
let activeSubmitToken = 0;

const initialSpec = detectIntent(
  initialUrlState.query,
  DEFAULT_CONTEXT_SIGNALS,
  readFeedbackSnapshot(),
);
const initialEntry = makeTimelineEntry(
  initialUrlState.query,
  initialSpec,
  DEFAULT_CONTEXT_SIGNALS,
  0,
);

export const useMorphStore = create<MorphState>((set, get) => ({
  currentSpec: initialSpec,
  signals: DEFAULT_CONTEXT_SIGNALS,
  history: [],
  timeline: [initialEntry],
  timelineIndex: 0,
  lastInput: initialUrlState.query,
  activeStepIndex: 0,
  activeCategoryFilter: 'all',
  actionFeedback: null,
  sessionClicksSaved: getClickComparison(initialSpec.intent).clicksSaved,
  compareMode: false,
  a11yMode: DEFAULT_CONTEXT_SIGNALS.accessibility === 'low-vision',
  theme: initialTheme,
  themeManualOverride: false,
  analyzing: null,
  lowConfidenceQuery: null,
  toasts: [],
  commandInputDraft: initialUrlState.query,
  accuracyAnsweredForTimelineId: null,
  inferenceSource: 'rules',

  setCommandInputDraft: (text: string) => {
    set({ commandInputDraft: text });
  },

  markAccuracyAnswered: () => {
    const { timeline, timelineIndex } = get();
    const activeId = timeline[timelineIndex]?.id ?? null;
    set({ accuracyAnsweredForTimelineId: activeId });
  },

  addToast: (
    text: string,
    tone: ToastMessage['tone'] = 'neutral',
    onUndo?: () => void,
  ) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({
      toasts: [...state.toasts, { id, text, tone, onUndo }].slice(-4),
    }));
    setTimeout(
      () => {
        get().dismissToast(id);
      },
      onUndo ? 5000 : 2800,
    );
  },

  dismissToast: (id: string) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  clearLowConfidence: () => {
    set({ lowConfidenceQuery: null });
  },

  submitIntent: (text: string, options?: { instant?: boolean }) => {
    if (analyzeTimer) {
      clearTimeout(analyzeTimer);
      analyzeTimer = null;
    }

    const requestToken = ++activeSubmitToken;
    const { signals, a11yMode } = get();
    const trimmed = text.trim();
    const fallbackSpec = detectIntent(text, signals, readFeedbackSnapshot());
    const reducedMotion =
      Boolean(options?.instant) || a11yMode || signals.accessibility === 'reduced-motion';

    const commitMorph = (specToApply: LayoutSpec, source: InferenceSource) => {
      if (requestToken !== activeSubmitToken) return;
      const state = get();
      const comparison = getClickComparison(specToApply.intent);
      const nextEntry = makeTimelineEntry(text, specToApply, state.signals, 0);
      const slicedTimeline = state.timeline.slice(0, state.timelineIndex + 1);
      const nextTimeline = [...slicedTimeline, nextEntry].slice(-25);

      const isLowConf = Boolean(trimmed) && specToApply.confidence < 0.3;

      set({
        analyzing: null,
        currentSpec: specToApply,
        inferenceSource: source,
        lastInput: text,
        commandInputDraft: text,
        activeStepIndex: 0,
        activeCategoryFilter: 'all',
        actionFeedback: null,
        accuracyAnsweredForTimelineId: null,
        lowConfidenceQuery: isLowConf ? trimmed : null,
        sessionClicksSaved: state.sessionClicksSaved + comparison.clicksSaved,
        history: [state.currentSpec, ...state.history].slice(0, 20),
        timeline: nextTimeline,
        timelineIndex: nextTimeline.length - 1,
      });

      if (trimmed && !isLowConf) {
        get().addToast(`Morphed to ${specToApply.label}`, 'accent');
      }
    };

    if (!trimmed || reducedMotion) {
      commitMorph(fallbackSpec, 'rules');
      return fallbackSpec;
    }

    set({
      analyzing: {
        active: true,
        query: trimmed,
        targetConfidence: fallbackSpec.confidence,
        targetLabel: fallbackSpec.label,
      },
      lowConfidenceQuery: null,
    });

    const minDelayPromise = new Promise<void>((resolve) => {
      analyzeTimer = setTimeout(() => {
        analyzeTimer = null;
        resolve();
      }, 320);
    });

    const aiPromise = fetchAiIntentWithTimeout(trimmed, signals, 3000);

    void Promise.all([aiPromise, minDelayPromise]).then(([aiPayload]) => {
      if (requestToken !== activeSubmitToken) return;

      if (aiPayload) {
        const latestSignals = get().signals;
        const aiSpec = buildLayoutSpecForIntent(
          aiPayload.intent,
          aiPayload.confidence,
          aiPayload.reasons,
          latestSignals,
          readFeedbackSnapshot(),
        );
        if (aiSpec) {
          commitMorph(aiSpec, 'ai');
          return;
        }
      }

      commitMorph(fallbackSpec, 'rules');
    });

    return fallbackSpec;
  },

  setSignals: (partial: Partial<ContextSignals>) => {
    const { signals, lastInput, currentSpec, history, activeStepIndex, timeline, timelineIndex } =
      get();
    const nextSignals: ContextSignals = { ...signals, ...partial };
    if (partial.screenWidth !== undefined && partial.screenSpace === undefined) {
      nextSignals.screenSpace = classifyScreenSpace(partial.screenWidth);
    }
    const nextSpec = detectIntent(lastInput, nextSignals, readFeedbackSnapshot());
    const boundedStep = Math.min(activeStepIndex, Math.max(0, nextSpec.flow.length - 1));
    const nextEntry = makeTimelineEntry(lastInput, nextSpec, nextSignals, boundedStep);
    const slicedTimeline = timeline.slice(0, timelineIndex + 1);
    const nextTimeline = [...slicedTimeline, nextEntry].slice(-25);

    set({
      signals: nextSignals,
      currentSpec: nextSpec,
      activeStepIndex: boundedStep,
      history: [currentSpec, ...history].slice(0, 20),
      timeline: nextTimeline,
      timelineIndex: nextTimeline.length - 1,
    });
  },

  updateScreenWidth: (width: number) => {
    const { signals, lastInput, activeStepIndex } = get();
    const nextSpace = classifyScreenSpace(width);
    if (signals.screenWidth === width && signals.screenSpace === nextSpace) return;

    const nextSignals: ContextSignals = {
      ...signals,
      screenWidth: width,
      screenSpace: nextSpace,
    };

    if (signals.screenSpace !== nextSpace) {
      const nextSpec = detectIntent(lastInput, nextSignals, readFeedbackSnapshot());
      const boundedStep = Math.min(activeStepIndex, Math.max(0, nextSpec.flow.length - 1));
      set({
        signals: nextSignals,
        currentSpec: nextSpec,
        activeStepIndex: boundedStep,
      });
    } else {
      set({ signals: nextSignals });
    }
  },

  recomputeWithFeedback: () => {
    const { signals, lastInput, activeStepIndex } = get();
    const nextSpec = detectIntent(lastInput, signals, readFeedbackSnapshot());
    const boundedStep = Math.min(activeStepIndex, Math.max(0, nextSpec.flow.length - 1));
    set({
      currentSpec: nextSpec,
      activeStepIndex: boundedStep,
    });
  },

  resetSpec: () => {
    activeSubmitToken += 1;
    if (analyzeTimer) {
      clearTimeout(analyzeTimer);
      analyzeTimer = null;
    }
    const { signals, currentSpec, history, timeline, timelineIndex } = get();
    const fallback = detectIntent('', signals, readFeedbackSnapshot());
    const nextEntry = makeTimelineEntry('', fallback, signals, 0);
    const slicedTimeline = timeline.slice(0, timelineIndex + 1);
    const nextTimeline = [...slicedTimeline, nextEntry].slice(-25);

    set({
      analyzing: null,
      lowConfidenceQuery: null,
      currentSpec: fallback,
      inferenceSource: 'rules',
      lastInput: '',
      commandInputDraft: '',
      activeStepIndex: 0,
      activeCategoryFilter: 'all',
      actionFeedback: null,
      accuracyAnsweredForTimelineId: null,
      history: [currentSpec, ...history].slice(0, 20),
      timeline: nextTimeline,
      timelineIndex: nextTimeline.length - 1,
    });
    get().addToast('Reset to Full Dashboard', 'neutral');
  },

  setActiveStepIndex: (index: number) => {
    const { currentSpec } = get();
    const bounded = Math.max(0, Math.min(index, Math.max(0, currentSpec.flow.length - 1)));
    set({ activeStepIndex: bounded });
  },

  nextStep: () => {
    const { activeStepIndex, currentSpec } = get();
    if (activeStepIndex < currentSpec.flow.length - 1) {
      set({ activeStepIndex: activeStepIndex + 1 });
    }
  },

  prevStep: () => {
    const { activeStepIndex } = get();
    if (activeStepIndex > 0) {
      set({ activeStepIndex: activeStepIndex - 1 });
    }
  },

  setCategoryFilter: (category: WidgetCategory | 'all') => {
    set({ activeCategoryFilter: category });
  },

  triggerControl: (controlLabel: string) => {
    const { nextStep, prevStep, addToast } = get();
    if (controlLabel === 'Next Step') {
      nextStep();
      return;
    }
    if (controlLabel === 'Previous Step') {
      prevStep();
      return;
    }
    set({ actionFeedback: `Executed "${controlLabel}"` });
    addToast(`Executed "${controlLabel}"`, 'success');
  },

  jumpToTimeline: (index: number) => {
    const { timeline } = get();
    if (index < 0 || index >= timeline.length) return;
    const target = timeline[index];
    set({
      timelineIndex: index,
      currentSpec: target.spec,
      signals: target.signals,
      lastInput: target.query,
      commandInputDraft: target.query,
      activeStepIndex: target.activeStepIndex,
      actionFeedback: null,
      lowConfidenceQuery: null,
    });
  },

  undoMorph: () => {
    const { timelineIndex, timeline, jumpToTimeline, addToast } = get();
    if (timelineIndex > 0) {
      const target = timeline[timelineIndex - 1];
      jumpToTimeline(timelineIndex - 1);
      addToast(`Undone → ${target.spec.label}`, 'neutral');
    }
  },

  redoMorph: () => {
    const { timelineIndex, timeline, jumpToTimeline, addToast } = get();
    if (timelineIndex < timeline.length - 1) {
      const target = timeline[timelineIndex + 1];
      jumpToTimeline(timelineIndex + 1);
      addToast(`Redone → ${target.spec.label}`, 'neutral');
    }
  },

  toggleCompareMode: () => {
    set((state) => ({ compareMode: !state.compareMode }));
  },

  toggleA11yMode: () => {
    const { a11yMode, signals, lastInput, addToast } = get();
    const nextA11y = !a11yMode;
    const nextSignals: ContextSignals = {
      ...signals,
      accessibility: nextA11y ? 'low-vision' : 'none',
    };
    const nextSpec = detectIntent(lastInput, nextSignals, readFeedbackSnapshot());
    set({
      a11yMode: nextA11y,
      signals: nextSignals,
      currentSpec: nextSpec,
      activeStepIndex: 0,
    });
    addToast(
      nextA11y ? 'Accessibility Mode enabled' : 'Accessibility Mode disabled',
      nextA11y ? 'success' : 'neutral',
    );
  },

  toggleTheme: () => {
    set((state) => ({
      theme: state.theme === 'dark' ? 'light' : 'dark',
      themeManualOverride: true,
    }));
  },

  setDensity: (density: LayoutDensity) => {
    set((state) => ({
      currentSpec: {
        ...state.currentSpec,
        density,
      },
    }));
    get().addToast(`Density set to ${density}`, 'neutral');
  },

  syncSystemTheme: (theme: 'dark' | 'light') => {
    if (!get().themeManualOverride) {
      set({ theme });
    }
  },

  hydrateUserWorkspace: ({
    role,
    theme,
    themeManualOverride,
    a11yMode,
    accessibility,
    history,
    timeline,
    timelineIndex,
    restoreActiveMorph,
  }) => {
    const prev = get();
    const nextSignals: ContextSignals = {
      ...prev.signals,
      role: role ?? prev.signals.role,
      accessibility:
        accessibility ?? (a11yMode ? 'low-vision' : prev.signals.accessibility),
    };

    const nextTimeline =
      timeline && timeline.length > 0
        ? timeline
        : [makeTimelineEntry('', detectIntent('', nextSignals, readFeedbackSnapshot()), nextSignals, 0)];
    const safeIdx =
      typeof timelineIndex === 'number' &&
      timelineIndex >= 0 &&
      timelineIndex < nextTimeline.length
        ? timelineIndex
        : nextTimeline.length - 1;

    if (restoreActiveMorph && timeline && timeline.length > 0) {
      const targetEntry = nextTimeline[safeIdx];
      const recomputedSpec = detectIntent(
        targetEntry.query,
        nextSignals,
        readFeedbackSnapshot(),
      );
      set({
        signals: nextSignals,
        theme: theme ?? prev.theme,
        themeManualOverride: themeManualOverride ?? prev.themeManualOverride,
        a11yMode: a11yMode ?? prev.a11yMode,
        history: history ?? [],
        timeline: nextTimeline,
        timelineIndex: safeIdx,
        currentSpec: recomputedSpec,
        lastInput: targetEntry.query,
        commandInputDraft: targetEntry.query,
        activeStepIndex: targetEntry.activeStepIndex ?? 0,
        actionFeedback: null,
        lowConfidenceQuery: null,
      });
      return;
    }

    const baseSpec = detectIntent('', nextSignals, readFeedbackSnapshot());
    set({
      signals: nextSignals,
      theme: theme ?? prev.theme,
      themeManualOverride: themeManualOverride ?? prev.themeManualOverride,
      a11yMode: a11yMode ?? prev.a11yMode,
      history: history ?? [],
      timeline: [makeTimelineEntry('', baseSpec, nextSignals, 0)],
      timelineIndex: 0,
      currentSpec: baseSpec,
      lastInput: '',
      commandInputDraft: '',
      activeStepIndex: 0,
      actionFeedback: null,
      lowConfidenceQuery: null,
    });
  },
}));
