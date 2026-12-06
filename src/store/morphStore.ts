import { create } from 'zustand';
import { detectIntent } from '../engine/ruleEngine';
import type { ContextSignals, LayoutSpec } from '../engine/types';
import type { WidgetCategory } from '../types/widget';

export const DEFAULT_CONTEXT_SIGNALS: ContextSignals = {
  device: 'desktop',
  urgency: 'medium',
  accessibility: 'none',
  role: 'ops-engineer',
};

interface MorphState {
  currentSpec: LayoutSpec;
  signals: ContextSignals;
  history: LayoutSpec[];
  lastInput: string;
  activeStepIndex: number;
  activeCategoryFilter: WidgetCategory | 'all';
  actionFeedback: string | null;
  submitIntent: (text: string) => LayoutSpec;
  setSignals: (partial: Partial<ContextSignals>) => void;
  resetSpec: () => void;
  setActiveStepIndex: (index: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setCategoryFilter: (category: WidgetCategory | 'all') => void;
  triggerControl: (controlLabel: string) => void;
}

const initialSpec = detectIntent('', DEFAULT_CONTEXT_SIGNALS);

export const useMorphStore = create<MorphState>((set, get) => ({
  currentSpec: initialSpec,
  signals: DEFAULT_CONTEXT_SIGNALS,
  history: [],
  lastInput: '',
  activeStepIndex: 0,
  activeCategoryFilter: 'all',
  actionFeedback: null,

  submitIntent: (text: string) => {
    const { currentSpec, signals, history } = get();
    const nextSpec = detectIntent(text, signals);
    set({
      currentSpec: nextSpec,
      lastInput: text,
      activeStepIndex: 0,
      activeCategoryFilter: 'all',
      actionFeedback: null,
      history: [currentSpec, ...history].slice(0, 20),
    });
    return nextSpec;
  },

  setSignals: (partial: Partial<ContextSignals>) => {
    const { signals, lastInput, currentSpec, history, activeStepIndex } = get();
    const nextSignals: ContextSignals = { ...signals, ...partial };
    const nextSpec = detectIntent(lastInput, nextSignals);
    const boundedStep = Math.min(activeStepIndex, Math.max(0, nextSpec.flow.length - 1));
    set({
      signals: nextSignals,
      currentSpec: nextSpec,
      activeStepIndex: boundedStep,
      history: [currentSpec, ...history].slice(0, 20),
    });
  },

  resetSpec: () => {
    const { signals, currentSpec, history } = get();
    const fallback = detectIntent('', signals);
    set({
      currentSpec: fallback,
      lastInput: '',
      activeStepIndex: 0,
      activeCategoryFilter: 'all',
      actionFeedback: null,
      history: [currentSpec, ...history].slice(0, 20),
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
}));
