import { create } from 'zustand';
import {
  detectCompoundBlend,
  type CompoundMatchInfo,
} from '../engine/compoundEngine';
import {
  extractEntitiesFromText,
  type ExtractedEntities,
} from '../engine/entityExtractor';
import { useFeedbackStore } from './feedbackStore';
import { useMorphStore } from './morphStore';

export type SpeechLocale = 'en-IN' | 'hi-IN' | 'kn-IN';

export interface AutoDetectedA11y {
  reducedMotion: boolean;
  highContrast: boolean;
  coarsePointer: boolean;
  colorScheme: 'light' | 'dark';
}

export interface A11yOverrides {
  reducedMotion: boolean | null;
  highContrast: boolean | null;
  coarsePointer: boolean | null;
}

interface ContextExtensionState {
  extractedFilters: ExtractedEntities;
  compoundBlend: CompoundMatchInfo | null;
  speechLocale: SpeechLocale;
  autoDetected: AutoDetectedA11y;
  overrides: A11yOverrides;
  removeFilter: (key: keyof ExtractedEntities) => void;
  clearFilters: () => void;
  setSpeechLocale: (locale: SpeechLocale) => void;
  updateAutoDetected: (partial: Partial<AutoDetectedA11y>) => void;
  setOverride: (key: keyof A11yOverrides, value: boolean | null) => void;
}

function readAutoDetected(): AutoDetectedA11y {
  if (typeof window === 'undefined') {
    return {
      reducedMotion: false,
      highContrast: false,
      coarsePointer: false,
      colorScheme: 'dark',
    };
  }
  return {
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    highContrast: window.matchMedia('(prefers-contrast: more)').matches,
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    colorScheme: window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark',
  };
}

const initialAuto = readAutoDetected();

export const useContextExtensionStore = create<ContextExtensionState>((set, get) => ({
  extractedFilters: extractEntitiesFromText(useMorphStore.getState().lastInput),
  compoundBlend: null,
  speechLocale: 'en-IN',
  autoDetected: initialAuto,
  overrides: {
    reducedMotion: null,
    highContrast: null,
    coarsePointer: null,
  },

  removeFilter: (key) => {
    set((state) => {
      const next = { ...state.extractedFilters };
      delete next[key];
      return { extractedFilters: next };
    });
  },

  clearFilters: () => {
    set({ extractedFilters: {} });
  },

  setSpeechLocale: (locale) => {
    set({ speechLocale: locale });
  },

  updateAutoDetected: (partial) => {
    const nextAuto = { ...get().autoDetected, ...partial };
    set({ autoDetected: nextAuto });

    const effectiveReduced =
      get().overrides.reducedMotion ?? nextAuto.reducedMotion;
    const morph = useMorphStore.getState();
    if (effectiveReduced && morph.signals.accessibility === 'none') {
      morph.setSignals({ accessibility: 'reduced-motion' });
    }
  },

  setOverride: (key, value) => {
    const nextOverrides = { ...get().overrides, [key]: value };
    set({ overrides: nextOverrides });

    if (key === 'reducedMotion') {
      const effective = value ?? get().autoDetected.reducedMotion;
      const morph = useMorphStore.getState();
      if (effective) {
        morph.setSignals({ accessibility: 'reduced-motion' });
      } else if (morph.signals.accessibility === 'reduced-motion') {
        morph.setSignals({ accessibility: 'none' });
      }
    }
  },
}));

// Sync extracted entities + compound intent blends additively when lastInput or signals change
let lastProcessedInput = useMorphStore.getState().lastInput;
let lastProcessedSignals = useMorphStore.getState().signals;
let isApplyingBlend = false;

useMorphStore.subscribe((state) => {
  if (isApplyingBlend) return;
  const inputChanged = state.lastInput !== lastProcessedInput;
  const signalsChanged = state.signals !== lastProcessedSignals;
  if (!inputChanged && !signalsChanged) return;

  lastProcessedInput = state.lastInput;
  lastProcessedSignals = state.signals;

  const entities = inputChanged
    ? extractEntitiesFromText(state.lastInput)
    : useContextExtensionStore.getState().extractedFilters;

  const fb = useFeedbackStore.getState();
  const blend = detectCompoundBlend(state.lastInput, state.signals, {
    adjustments: fb.adjustments,
    pinned: fb.pinned,
    counts: fb.counts,
    layoutVotes: fb.layoutVotes,
  });

  useContextExtensionStore.setState({
    extractedFilters: entities,
    compoundBlend: blend,
  });

  if (blend) {
    isApplyingBlend = true;
    useMorphStore.setState({
      currentSpec: blend.blendedSpec,
    });
    isApplyingBlend = false;
  }
});
