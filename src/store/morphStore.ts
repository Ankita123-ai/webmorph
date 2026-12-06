import { create } from 'zustand';
import { getClickComparison } from '../engine/intentMetadata';
import { detectIntent } from '../engine/ruleEngine';
import {
  classifyScreenSpace,
  type ContextSignals,
  type LayoutSpec,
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

function getInitialWidth(): number {
  if (typeof window === 'undefined') return 1440;
  return window.innerWidth;
}

const initialWidth = getInitialWidth();

export const DEFAULT_CONTEXT_SIGNALS: ContextSignals = {
  device: initialWidth < 768 ? 'mobile' : initialWidth < 1100 ? 'tablet' : 'desktop',
  urgency: 'medium',
  accessibility: 'none',
  role: 'ops-engineer',
  screenWidth: initialWidth,
  screenSpace: classifyScreenSpace(initialWidth),
};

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
  submitIntent: (text: string) => LayoutSpec;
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

const initialSpec = detectIntent('', DEFAULT_CONTEXT_SIGNALS, readFeedbackSnapshot());
const initialEntry = makeTimelineEntry('', initialSpec, DEFAULT_CONTEXT_SIGNALS, 0);

export const useMorphStore = create<MorphState>((set, get) => ({
  currentSpec: initialSpec,
  signals: DEFAULT_CONTEXT_SIGNALS,
  history: [],
  timeline: [initialEntry],
  timelineIndex: 0,
  lastInput: '',
  activeStepIndex: 0,
  activeCategoryFilter: 'all',
  actionFeedback: null,
  sessionClicksSaved: 0,
  compareMode: false,
  a11yMode: false,

  submitIntent: (text: string) => {
    const {
      currentSpec,
      signals,
      history,
      timeline,
      timelineIndex,
      sessionClicksSaved,
    } = get();
    const nextSpec = detectIntent(text, signals, readFeedbackSnapshot());
    const comparison = getClickComparison(nextSpec.intent);
    const nextEntry = makeTimelineEntry(text, nextSpec, signals, 0);
    const slicedTimeline = timeline.slice(0, timelineIndex + 1);
    const nextTimeline = [...slicedTimeline, nextEntry].slice(-25);

    set({
      currentSpec: nextSpec,
      lastInput: text,
      activeStepIndex: 0,
      activeCategoryFilter: 'all',
      actionFeedback: null,
      sessionClicksSaved: sessionClicksSaved + comparison.clicksSaved,
      history: [currentSpec, ...history].slice(0, 20),
      timeline: nextTimeline,
      timelineIndex: nextTimeline.length - 1,
    });
    return nextSpec;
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
    const { signals, currentSpec, history, timeline, timelineIndex } = get();
    const fallback = detectIntent('', signals, readFeedbackSnapshot());
    const nextEntry = makeTimelineEntry('', fallback, signals, 0);
    const slicedTimeline = timeline.slice(0, timelineIndex + 1);
    const nextTimeline = [...slicedTimeline, nextEntry].slice(-25);

    set({
      currentSpec: fallback,
      lastInput: '',
      activeStepIndex: 0,
      activeCategoryFilter: 'all',
      actionFeedback: null,
      history: [currentSpec, ...history].slice(0, 20),
      timeline: nextTimeline,
      timelineIndex: nextTimeline.length - 1,
    });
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
    const { nextStep, prevStep } = get();
    if (controlLabel === 'Next Step') {
      nextStep();
      return;
    }
    if (controlLabel === 'Previous Step') {
      prevStep();
      return;
    }
    set({ actionFeedback: `Executed "${controlLabel}"` });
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
      activeStepIndex: target.activeStepIndex,
      actionFeedback: null,
    });
  },

  undoMorph: () => {
    const { timelineIndex, jumpToTimeline } = get();
    if (timelineIndex > 0) {
      jumpToTimeline(timelineIndex - 1);
    }
  },

  redoMorph: () => {
    const { timelineIndex, timeline, jumpToTimeline } = get();
    if (timelineIndex < timeline.length - 1) {
      jumpToTimeline(timelineIndex + 1);
    }
  },

  toggleCompareMode: () => {
    set((state) => ({ compareMode: !state.compareMode }));
  },

  toggleA11yMode: () => {
    const { a11yMode, signals, lastInput } = get();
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
  },
}));
