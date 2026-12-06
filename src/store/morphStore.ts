import { create } from 'zustand';
import { detectIntent } from '../engine/ruleEngine';
import type { ContextSignals, LayoutSpec } from '../engine/types';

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
  submitIntent: (text: string) => LayoutSpec;
  setSignals: (partial: Partial<ContextSignals>) => void;
  resetSpec: () => void;
}

const initialSpec = detectIntent('', DEFAULT_CONTEXT_SIGNALS);

export const useMorphStore = create<MorphState>((set, get) => ({
  currentSpec: initialSpec,
  signals: DEFAULT_CONTEXT_SIGNALS,
  history: [],
  lastInput: '',

  submitIntent: (text: string) => {
    const { currentSpec, signals, history } = get();
    const nextSpec = detectIntent(text, signals);
    set({
      currentSpec: nextSpec,
      lastInput: text,
      history: [currentSpec, ...history].slice(0, 20),
    });
    return nextSpec;
  },

  setSignals: (partial: Partial<ContextSignals>) => {
    const { signals, lastInput, currentSpec, history } = get();
    const nextSignals: ContextSignals = { ...signals, ...partial };
    const nextSpec = detectIntent(lastInput, nextSignals);
    set({
      signals: nextSignals,
      currentSpec: nextSpec,
      history: [currentSpec, ...history].slice(0, 20),
    });
  },

  resetSpec: () => {
    const { signals, currentSpec, history } = get();
    const fallback = detectIntent('', signals);
    set({
      currentSpec: fallback,
      lastInput: '',
      history: [currentSpec, ...history].slice(0, 20),
    });
  },
}));
