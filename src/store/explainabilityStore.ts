import { create } from 'zustand';
import type { LayoutDensity, LayoutSpec } from '../engine/types';
import { useMorphStore } from './morphStore';

export interface MovedWidgetDiff {
  widgetId: string;
  oldPosition: string;
  newPosition: string;
}

export interface MorphDiffRecord {
  id: string;
  timestamp: string;
  fromLabel: string;
  toLabel: string;
  shown: string[];
  hidden: string[];
  moved: MovedWidgetDiff[];
  densityBefore: LayoutDensity;
  densityAfter: LayoutDensity;
  navigationBefore: string[];
  navigationAfter: string[];
  controlsBefore: string[];
  controlsAfter: string[];
}

interface ExplainabilityState {
  layoutLocked: boolean;
  lastDiff: MorphDiffRecord | null;
  highlightedWidgetIds: string[];
  toggleLayoutLock: () => void;
  clearHighlights: () => void;
}

let highlightTimer: ReturnType<typeof setTimeout> | null = null;

function buildPositionMap(spec: LayoutSpec): Map<string, string> {
  const map = new Map<string, string>();
  spec.flow.forEach((id, idx) => {
    map.set(id, `flow #${idx + 1}`);
  });
  spec.secondary.forEach((id, idx) => {
    map.set(id, `rail #${idx + 1}`);
  });
  return map;
}

function computeMorphDiff(prev: LayoutSpec, next: LayoutSpec): MorphDiffRecord | null {
  const prevPos = buildPositionMap(prev);
  const nextPos = buildPositionMap(next);

  const shown: string[] = [];
  const hidden: string[] = [];
  const moved: MovedWidgetDiff[] = [];

  for (const [id, newPosition] of nextPos.entries()) {
    const oldPosition = prevPos.get(id);
    if (!oldPosition) {
      shown.push(id);
    } else if (oldPosition !== newPosition) {
      moved.push({ widgetId: id, oldPosition, newPosition });
    }
  }

  for (const id of prevPos.keys()) {
    if (!nextPos.has(id)) {
      hidden.push(id);
    }
  }

  const unchangedStructure =
    shown.length === 0 &&
    hidden.length === 0 &&
    moved.length === 0 &&
    prev.density === next.density &&
    prev.intent === next.intent;

  if (unchangedStructure) return null;

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toTimeString().slice(0, 8),
    fromLabel: prev.label,
    toLabel: next.label,
    shown,
    hidden,
    moved,
    densityBefore: prev.density,
    densityAfter: next.density,
    navigationBefore: [...prev.navigation],
    navigationAfter: [...next.navigation],
    controlsBefore: [...prev.controls],
    controlsAfter: [...next.controls],
  };
}

export const useExplainabilityStore = create<ExplainabilityState>((set) => ({
  layoutLocked: false,
  lastDiff: null,
  highlightedWidgetIds: [],

  toggleLayoutLock: () => {
    set((state) => {
      const nextLocked = !state.layoutLocked;
      useMorphStore
        .getState()
        .addToast(
          nextLocked
            ? 'Layout locked — automatic morphs & suggestions paused'
            : 'Layout unlocked',
          nextLocked ? 'warning' : 'neutral',
        );
      return { layoutLocked: nextLocked };
    });
  },

  clearHighlights: () => {
    set({ highlightedWidgetIds: [] });
  },
}));

// Subscribe additively to morphStore spec changes to compute Morph Diffs & 2s highlights
let previousSpec: LayoutSpec = useMorphStore.getState().currentSpec;

useMorphStore.subscribe((state) => {
  const nextSpec = state.currentSpec;
  if (nextSpec === previousSpec) return;

  const diff = computeMorphDiff(previousSpec, nextSpec);
  previousSpec = nextSpec;

  if (!diff) return;

  const changedIds = [...diff.shown, ...diff.moved.map((m) => m.widgetId)];
  useExplainabilityStore.setState({
    lastDiff: diff,
    highlightedWidgetIds: changedIds,
  });

  if (highlightTimer) clearTimeout(highlightTimer);
  highlightTimer = setTimeout(() => {
    highlightTimer = null;
    useExplainabilityStore.setState({ highlightedWidgetIds: [] });
  }, 2000);

  if (diff.shown.length > 0 || diff.hidden.length > 0 || diff.moved.length > 0) {
    useMorphStore
      .getState()
      .addToast(
        `Diff: +${diff.shown.length} shown, -${diff.hidden.length} hidden, ${diff.moved.length} moved`,
        'accent',
      );
  }
});
