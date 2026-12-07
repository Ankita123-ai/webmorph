import { create } from 'zustand';
import { getWidgetById } from '../registry/widgetRegistry';

const STORAGE_KEY = 'webmorph_feedback_v1';

export type FeedbackActionType =
  | 'pin'
  | 'unpin'
  | 'hide'
  | 'not_useful'
  | 'layout_up'
  | 'layout_down'
  | 'intent_confirmed'
  | 'intent_rejected';

export interface WidgetFeedbackCounts {
  hide: number;
  notUseful: number;
  pin: number;
}

export interface AdaptationLogEntry {
  id: string;
  timestamp: string;
  intent: string;
  intentLabel: string;
  widgetId?: string;
  action: FeedbackActionType;
  message: string;
}

export interface FeedbackSnapshot {
  adjustments: Record<string, Record<string, number>>;
  pinned: Record<string, Record<string, boolean>>;
  counts: Record<string, Record<string, WidgetFeedbackCounts>>;
  layoutVotes: Record<string, 'up' | 'down'>;
}

export interface PersistedFeedbackData extends FeedbackSnapshot {
  adaptationLog: AdaptationLogEntry[];
}

interface FeedbackState extends PersistedFeedbackData {
  pinWidget: (intent: string, intentLabel: string, widgetId: string) => void;
  hideWidget: (intent: string, intentLabel: string, widgetId: string) => void;
  markNotUseful: (intent: string, intentLabel: string, widgetId: string) => void;
  voteLayout: (
    intent: string,
    intentLabel: string,
    vote: 'up' | 'down',
    flowIds: string[],
    secondaryIds: string[],
  ) => void;
  recordIntentAccuracy: (
    intent: string,
    intentLabel: string,
    correct: boolean,
    flowIds: string[],
  ) => void;
  hydrateFeedback: (data: PersistedFeedbackData) => void;
  resetLearning: () => void;
}

export const EMPTY_FEEDBACK_DATA: PersistedFeedbackData = {
  adjustments: {},
  pinned: {},
  counts: {},
  layoutVotes: {},
  adaptationLog: [],
};

const EMPTY_DATA = EMPTY_FEEDBACK_DATA;

function clampWeight(value: number): number {
  return Number(Math.max(-1.5, Math.min(1.5, value)).toFixed(2));
}

function loadFromStorage(): PersistedFeedbackData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_DATA;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return EMPTY_DATA;
    const record = parsed as Partial<PersistedFeedbackData>;
    return {
      adjustments: record.adjustments ?? {},
      pinned: record.pinned ?? {},
      counts: record.counts ?? {},
      layoutVotes: record.layoutVotes ?? {},
      adaptationLog: Array.isArray(record.adaptationLog) ? record.adaptationLog : [],
    };
  } catch {
    return EMPTY_DATA;
  }
}

function saveToStorage(data: PersistedFeedbackData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

function formatTime(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

function widgetTitle(widgetId: string): string {
  return getWidgetById(widgetId)?.title ?? widgetId;
}

const initialData = loadFromStorage();

export const useFeedbackStore = create<FeedbackState>((set, get) => ({
  ...initialData,

  pinWidget: (intent, intentLabel, widgetId) => {
    const state = get();
    const currentlyPinned = Boolean(state.pinned[intent]?.[widgetId]);
    const nextPinnedForIntent = {
      ...(state.pinned[intent] ?? {}),
      [widgetId]: !currentlyPinned,
    };

    const currentWeight = state.adjustments[intent]?.[widgetId] ?? 0;
    const delta = currentlyPinned ? -0.65 : 0.65;
    const nextAdjustmentsForIntent = {
      ...(state.adjustments[intent] ?? {}),
      [widgetId]: clampWeight(currentWeight + delta),
    };

    const prevCounts = state.counts[intent]?.[widgetId] ?? {
      hide: 0,
      notUseful: 0,
      pin: 0,
    };
    const nextCountsForIntent = {
      ...(state.counts[intent] ?? {}),
      [widgetId]: {
        ...prevCounts,
        pin: currentlyPinned ? prevCounts.pin : prevCounts.pin + 1,
      },
    };

    const title = widgetTitle(widgetId);
    const entry: AdaptationLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: formatTime(),
      intent,
      intentLabel,
      widgetId,
      action: currentlyPinned ? 'unpin' : 'pin',
      message: currentlyPinned
        ? `Unpinned ${title} from primary flow for '${intentLabel}'.`
        : `Pinned ${title} for '${intentLabel}', so it stays in the primary flow (+0.65 weight).`,
    };

    const nextData: PersistedFeedbackData = {
      adjustments: { ...state.adjustments, [intent]: nextAdjustmentsForIntent },
      pinned: { ...state.pinned, [intent]: nextPinnedForIntent },
      counts: { ...state.counts, [intent]: nextCountsForIntent },
      layoutVotes: state.layoutVotes,
      adaptationLog: [entry, ...state.adaptationLog].slice(0, 40),
    };

    saveToStorage(nextData);
    set(nextData);
  },

  hideWidget: (intent, intentLabel, widgetId) => {
    const state = get();
    const currentWeight = state.adjustments[intent]?.[widgetId] ?? 0;
    const nextAdjustmentsForIntent = {
      ...(state.adjustments[intent] ?? {}),
      [widgetId]: clampWeight(currentWeight - 0.45),
    };

    const nextPinnedForIntent = {
      ...(state.pinned[intent] ?? {}),
      [widgetId]: false,
    };

    const prevCounts = state.counts[intent]?.[widgetId] ?? {
      hide: 0,
      notUseful: 0,
      pin: 0,
    };
    const nextHideCount = prevCounts.hide + 1;
    const nextCountsForIntent = {
      ...(state.counts[intent] ?? {}),
      [widgetId]: {
        ...prevCounts,
        hide: nextHideCount,
      },
    };

    const title = widgetTitle(widgetId);
    const message =
      nextHideCount >= 2
        ? `You hid ${title} ${nextHideCount} times for '${intentLabel}', so it is deprioritized.`
        : `You hid ${title} for '${intentLabel}', moving it out of primary flow (-0.45 weight).`;

    const entry: AdaptationLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: formatTime(),
      intent,
      intentLabel,
      widgetId,
      action: 'hide',
      message,
    };

    const nextData: PersistedFeedbackData = {
      adjustments: { ...state.adjustments, [intent]: nextAdjustmentsForIntent },
      pinned: { ...state.pinned, [intent]: nextPinnedForIntent },
      counts: { ...state.counts, [intent]: nextCountsForIntent },
      layoutVotes: state.layoutVotes,
      adaptationLog: [entry, ...state.adaptationLog].slice(0, 40),
    };

    saveToStorage(nextData);
    set(nextData);
  },

  markNotUseful: (intent, intentLabel, widgetId) => {
    const state = get();
    const currentWeight = state.adjustments[intent]?.[widgetId] ?? 0;
    const nextAdjustmentsForIntent = {
      ...(state.adjustments[intent] ?? {}),
      [widgetId]: clampWeight(currentWeight - 0.2),
    };

    const prevCounts = state.counts[intent]?.[widgetId] ?? {
      hide: 0,
      notUseful: 0,
      pin: 0,
    };
    const nextCount = prevCounts.notUseful + 1;
    const nextCountsForIntent = {
      ...(state.counts[intent] ?? {}),
      [widgetId]: {
        ...prevCounts,
        notUseful: nextCount,
      },
    };

    const title = widgetTitle(widgetId);
    const entry: AdaptationLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: formatTime(),
      intent,
      intentLabel,
      widgetId,
      action: 'not_useful',
      message: `Marked ${title} not useful ${nextCount > 1 ? `${nextCount} times ` : ''}for '${intentLabel}' (-0.20 weight).`,
    };

    const nextData: PersistedFeedbackData = {
      adjustments: { ...state.adjustments, [intent]: nextAdjustmentsForIntent },
      pinned: state.pinned,
      counts: { ...state.counts, [intent]: nextCountsForIntent },
      layoutVotes: state.layoutVotes,
      adaptationLog: [entry, ...state.adaptationLog].slice(0, 40),
    };

    saveToStorage(nextData);
    set(nextData);
  },

  voteLayout: (intent, intentLabel, vote, flowIds, secondaryIds) => {
    const state = get();
    const flowDelta = vote === 'up' ? 0.12 : -0.12;
    const secDelta = vote === 'up' ? 0.06 : -0.06;

    const nextIntentAdjustments = { ...(state.adjustments[intent] ?? {}) };
    for (const id of flowIds) {
      nextIntentAdjustments[id] = clampWeight((nextIntentAdjustments[id] ?? 0) + flowDelta);
    }
    for (const id of secondaryIds) {
      nextIntentAdjustments[id] = clampWeight((nextIntentAdjustments[id] ?? 0) + secDelta);
    }

    const entry: AdaptationLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: formatTime(),
      intent,
      intentLabel,
      action: vote === 'up' ? 'layout_up' : 'layout_down',
      message:
        vote === 'up'
          ? `Boosted ${flowIds.length} flow and ${secondaryIds.length} supporting widgets after thumbs up on '${intentLabel}'.`
          : `Penalized ${flowIds.length} flow and ${secondaryIds.length} supporting widgets after thumbs down on '${intentLabel}'.`,
    };

    const nextData: PersistedFeedbackData = {
      adjustments: { ...state.adjustments, [intent]: nextIntentAdjustments },
      pinned: state.pinned,
      counts: state.counts,
      layoutVotes: { ...state.layoutVotes, [intent]: vote },
      adaptationLog: [entry, ...state.adaptationLog].slice(0, 40),
    };

    saveToStorage(nextData);
    set(nextData);
  },

  recordIntentAccuracy: (intent, intentLabel, correct, flowIds) => {
    const state = get();
    const delta = correct ? 0.08 : -0.08;
    const nextIntentAdjustments = { ...(state.adjustments[intent] ?? {}) };
    for (const id of flowIds) {
      nextIntentAdjustments[id] = clampWeight((nextIntentAdjustments[id] ?? 0) + delta);
    }

    const entry: AdaptationLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: formatTime(),
      intent,
      intentLabel,
      action: correct ? 'intent_confirmed' : 'intent_rejected',
      message: correct
        ? `Confirmed '${intentLabel}' matched your intent (+0.08 to flow widgets).`
        : `Reported '${intentLabel}' did not match your intent (-0.08 to flow widgets).`,
    };

    const nextData: PersistedFeedbackData = {
      adjustments: { ...state.adjustments, [intent]: nextIntentAdjustments },
      pinned: state.pinned,
      counts: state.counts,
      layoutVotes: { ...state.layoutVotes, [intent]: correct ? 'up' : 'down' },
      adaptationLog: [entry, ...state.adaptationLog].slice(0, 40),
    };

    saveToStorage(nextData);
    set(nextData);
  },

  hydrateFeedback: (data) => {
    saveToStorage(data);
    set({ ...data });
  },

  resetLearning: () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    set({ ...EMPTY_DATA });
  },
}));
