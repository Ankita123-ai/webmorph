import { create } from 'zustand';
import { getWidgetById } from '../registry/widgetRegistry';
import { useMorphStore } from './morphStore';

export interface ImplicitSuggestion {
  intent: string;
  label: string;
  query: string;
  evidence: string[];
}

interface IntentMappingRule {
  intent: string;
  label: string;
  query: string;
  widgetIds: string[];
}

const IMPLICIT_INTENT_RULES: IntentMappingRule[] = [
  {
    intent: 'investigate_failures',
    label: 'investigating failures',
    query: 'Investigate failed transactions',
    widgetIds: [
      'failed-transactions',
      'error-rate-chart',
      'decline-reasons',
      'sla-incidents',
    ],
  },
  {
    intent: 'fraud_response',
    label: 'responding to fraud',
    query: 'Fraud right now',
    widgetIds: ['fraud-alerts', 'chargebacks-disputes', 'three-ds-challenge'],
  },
  {
    intent: 'review_revenue',
    label: 'reviewing revenue',
    query: 'Review revenue and top merchants',
    widgetIds: ['revenue-trend', 'top-merchants', 'auth-approval-rate'],
  },
  {
    intent: 'process_refunds',
    label: 'processing refunds',
    query: 'Process urgent refunds queue',
    widgetIds: ['refunds-queue'],
  },
  {
    intent: 'settlement_check',
    label: 'checking settlements',
    query: 'Check ACH settlement and liquidity float',
    widgetIds: ['settlement-status', 'reserve-liquidity', 'currency-fx-exposure'],
  },
];

interface InteractionState {
  dwellMsByWidget: Record<string, number>;
  clicksByWidget: Record<string, number>;
  filterUsesByWidget: Record<string, number>;
  lastSuggestedIntent: string | null;
  activeSuggestion: ImplicitSuggestion | null;
  addDwell: (widgetId: string, deltaMs: number) => void;
  recordWidgetClick: (widgetId: string) => void;
  recordFilterUse: (widgetId: string) => void;
  acceptSuggestion: () => void;
  dismissSuggestion: () => void;
  resetInteractions: () => void;
}

function evaluateImplicitSuggestion(
  widgetId: string,
  dwellMsByWidget: Record<string, number>,
  clicksByWidget: Record<string, number>,
  filterUsesByWidget: Record<string, number>,
  lastSuggestedIntent: string | null,
): ImplicitSuggestion | null {
  const currentIntent = useMorphStore.getState().currentSpec.intent;
  const rule = IMPLICIT_INTENT_RULES.find((r) => r.widgetIds.includes(widgetId));
  if (!rule) return null;
  if (currentIntent === rule.intent || lastSuggestedIntent === rule.intent) {
    return null;
  }

  let totalDwellMs = 0;
  let totalClicks = 0;
  let totalFilters = 0;

  for (const id of rule.widgetIds) {
    totalDwellMs += dwellMsByWidget[id] ?? 0;
    totalClicks += clicksByWidget[id] ?? 0;
    totalFilters += filterUsesByWidget[id] ?? 0;
  }

  const meetsThreshold =
    totalDwellMs > 8000 || totalClicks >= 3 || totalFilters >= 2;
  if (!meetsThreshold) return null;

  const title = getWidgetById(widgetId)?.title ?? widgetId;
  const evidence: string[] = [];
  if (totalDwellMs > 8000) {
    evidence.push(`Viewed ${title} ${Math.round(totalDwellMs / 1000)}s`);
  }
  if (totalClicks > 0) {
    evidence.push(`${totalClicks} click${totalClicks === 1 ? '' : 's'}`);
  }
  if (totalFilters > 0) {
    evidence.push(`${totalFilters} filter action${totalFilters === 1 ? '' : 's'}`);
  }

  return {
    intent: rule.intent,
    label: rule.label,
    query: rule.query,
    evidence,
  };
}

export const useInteractionStore = create<InteractionState>((set, get) => ({
  dwellMsByWidget: {},
  clicksByWidget: {},
  filterUsesByWidget: {},
  lastSuggestedIntent: null,
  activeSuggestion: null,

  addDwell: (widgetId, deltaMs) => {
    const state = get();
    const nextDwell = {
      ...state.dwellMsByWidget,
      [widgetId]: (state.dwellMsByWidget[widgetId] ?? 0) + deltaMs,
    };
    const nextSuggestion =
      state.activeSuggestion ??
      evaluateImplicitSuggestion(
        widgetId,
        nextDwell,
        state.clicksByWidget,
        state.filterUsesByWidget,
        state.lastSuggestedIntent,
      );

    set({
      dwellMsByWidget: nextDwell,
      activeSuggestion: nextSuggestion,
      lastSuggestedIntent: nextSuggestion
        ? nextSuggestion.intent
        : state.lastSuggestedIntent,
    });
  },

  recordWidgetClick: (widgetId) => {
    const state = get();
    const nextClicks = {
      ...state.clicksByWidget,
      [widgetId]: (state.clicksByWidget[widgetId] ?? 0) + 1,
    };
    const nextSuggestion =
      state.activeSuggestion ??
      evaluateImplicitSuggestion(
        widgetId,
        state.dwellMsByWidget,
        nextClicks,
        state.filterUsesByWidget,
        state.lastSuggestedIntent,
      );

    set({
      clicksByWidget: nextClicks,
      activeSuggestion: nextSuggestion,
      lastSuggestedIntent: nextSuggestion
        ? nextSuggestion.intent
        : state.lastSuggestedIntent,
    });
  },

  recordFilterUse: (widgetId) => {
    const state = get();
    const nextFilters = {
      ...state.filterUsesByWidget,
      [widgetId]: (state.filterUsesByWidget[widgetId] ?? 0) + 1,
    };
    const nextSuggestion =
      state.activeSuggestion ??
      evaluateImplicitSuggestion(
        widgetId,
        state.dwellMsByWidget,
        state.clicksByWidget,
        nextFilters,
        state.lastSuggestedIntent,
      );

    set({
      filterUsesByWidget: nextFilters,
      activeSuggestion: nextSuggestion,
      lastSuggestedIntent: nextSuggestion
        ? nextSuggestion.intent
        : state.lastSuggestedIntent,
    });
  },

  acceptSuggestion: () => {
    const suggestion = get().activeSuggestion;
    if (!suggestion) return;
    set({ activeSuggestion: null });
    useMorphStore.getState().submitIntent(suggestion.query);
  },

  dismissSuggestion: () => {
    set({ activeSuggestion: null });
  },

  resetInteractions: () => {
    set({
      dwellMsByWidget: {},
      clicksByWidget: {},
      filterUsesByWidget: {},
      lastSuggestedIntent: null,
      activeSuggestion: null,
    });
  },
}));
