import { create } from 'zustand';
import { FAILED_TRANSACTIONS } from '../data/mockPaymentsData';
import { useMorphStore } from './morphStore';
import { useSimulationStore } from './simulationStore';

const WORKFLOW_STORAGE_KEY = 'webmorph_workflow_v1';

export interface WorkflowStageDef {
  id: 'detect' | 'root_cause' | 'related_events' | 'resolve';
  label: string;
  controls: string[];
}

export const FAILURE_WORKFLOW_STAGES: WorkflowStageDef[] = [
  {
    id: 'detect',
    label: 'Detect',
    controls: ['Select Retryable', 'Next'],
  },
  {
    id: 'root_cause',
    label: 'Root Cause',
    controls: ['Mark root cause', 'Next'],
  },
  {
    id: 'related_events',
    label: 'Related Events',
    controls: ['Replay Failed Webhooks', 'Next'],
  },
  {
    id: 'resolve',
    label: 'Resolve',
    controls: ['Retry selected', 'Escalate', 'Resolve Incident'],
  },
];

export type TxActionStatus = 'retried' | 'escalated';

export interface WorkflowSnapshot {
  currentStageIndex: number;
  completedStages: number[];
  selectedTxIds: string[];
  txStatusOverrides: Record<string, TxActionStatus>;
  markedRootCause: string | null;
  incidentResolved: boolean;
  webhooksReplayed: boolean;
  draftNote: string;
}

interface PersistedWorkflowPayload extends WorkflowSnapshot {
  intent: string;
}

interface WorkflowState extends WorkflowSnapshot {
  undoStack: WorkflowSnapshot[];
  resumePrompt: PersistedWorkflowPayload | null;
  toggleTxSelection: (txId: string) => void;
  selectRetryableTxs: () => void;
  setStage: (index: number) => void;
  advanceStage: () => void;
  markRootCause: (cause?: string) => void;
  replayWebhooks: () => void;
  retrySelectedTxs: () => void;
  escalateSelectedTxs: () => void;
  resolveWorkflowIncident: () => void;
  setDraftNote: (note: string) => void;
  undoWorkflowAction: () => void;
  resumeInvestigation: () => void;
  discardResume: () => void;
  runStageControl: (control: string) => void;
}

const DEFAULT_SNAPSHOT: WorkflowSnapshot = {
  currentStageIndex: 0,
  completedStages: [],
  selectedTxIds: [],
  txStatusOverrides: {},
  markedRootCause: null,
  incidentResolved: false,
  webhooksReplayed: false,
  draftNote: '',
};

function loadSavedWorkflow(): PersistedWorkflowPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(WORKFLOW_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const record = parsed as Partial<PersistedWorkflowPayload>;
    if (typeof record.currentStageIndex !== 'number') return null;

    const hasMeaningfulProgress =
      record.currentStageIndex > 0 ||
      (Array.isArray(record.selectedTxIds) && record.selectedTxIds.length > 0) ||
      Boolean(record.markedRootCause) ||
      (typeof record.draftNote === 'string' && record.draftNote.trim().length > 0);

    if (!hasMeaningfulProgress) return null;

    return {
      intent: typeof record.intent === 'string' ? record.intent : 'investigate_failures',
      currentStageIndex: Math.max(
        0,
        Math.min(FAILURE_WORKFLOW_STAGES.length - 1, record.currentStageIndex),
      ),
      completedStages: Array.isArray(record.completedStages) ? record.completedStages : [],
      selectedTxIds: Array.isArray(record.selectedTxIds) ? record.selectedTxIds : [],
      txStatusOverrides: record.txStatusOverrides ?? {},
      markedRootCause: record.markedRootCause ?? null,
      incidentResolved: Boolean(record.incidentResolved),
      webhooksReplayed: Boolean(record.webhooksReplayed),
      draftNote: typeof record.draftNote === 'string' ? record.draftNote : '',
    };
  } catch {
    return null;
  }
}

function saveWorkflow(snapshot: WorkflowSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedWorkflowPayload = {
      intent: 'investigate_failures',
      ...snapshot,
    };
    window.localStorage.setItem(WORKFLOW_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

function clearSavedWorkflow(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(WORKFLOW_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function extractSnapshot(state: WorkflowState): WorkflowSnapshot {
  return {
    currentStageIndex: state.currentStageIndex,
    completedStages: [...state.completedStages],
    selectedTxIds: [...state.selectedTxIds],
    txStatusOverrides: { ...state.txStatusOverrides },
    markedRootCause: state.markedRootCause,
    incidentResolved: state.incidentResolved,
    webhooksReplayed: state.webhooksReplayed,
    draftNote: state.draftNote,
  };
}

const initialResume = loadSavedWorkflow();

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  ...DEFAULT_SNAPSHOT,
  undoStack: [],
  resumePrompt: initialResume,

  toggleTxSelection: (txId) => {
    const state = get();
    const exists = state.selectedTxIds.includes(txId);
    const nextSelected = exists
      ? state.selectedTxIds.filter((id) => id !== txId)
      : [...state.selectedTxIds, txId];

    const nextSnapshot: WorkflowSnapshot = {
      ...extractSnapshot(state),
      selectedTxIds: nextSelected,
    };
    saveWorkflow(nextSnapshot);
    set({ selectedTxIds: nextSelected, resumePrompt: null });
  },

  selectRetryableTxs: () => {
    const state = get();
    const prev = extractSnapshot(state);
    const retryableIds = FAILED_TRANSACTIONS.filter((t) => t.retryable).map((t) => t.id);
    const nextSnapshot: WorkflowSnapshot = {
      ...prev,
      selectedTxIds: retryableIds,
    };
    saveWorkflow(nextSnapshot);
    set({
      ...nextSnapshot,
      undoStack: [...state.undoStack, prev].slice(-15),
      resumePrompt: null,
    });
    useMorphStore
      .getState()
      .addToast(`Selected ${retryableIds.length} retryable transactions`, 'accent');
  },

  setStage: (index) => {
    const bounded = Math.max(0, Math.min(FAILURE_WORKFLOW_STAGES.length - 1, index));
    const state = get();
    const nextSnapshot: WorkflowSnapshot = {
      ...extractSnapshot(state),
      currentStageIndex: bounded,
    };
    saveWorkflow(nextSnapshot);
    set({ currentStageIndex: bounded, resumePrompt: null });
    useMorphStore.getState().setActiveStepIndex(bounded);
  },

  advanceStage: () => {
    const state = get();
    const prev = extractSnapshot(state);
    const completed = state.completedStages.includes(state.currentStageIndex)
      ? state.completedStages
      : [...state.completedStages, state.currentStageIndex];
    const nextIdx = Math.min(
      FAILURE_WORKFLOW_STAGES.length - 1,
      state.currentStageIndex + 1,
    );

    const nextSnapshot: WorkflowSnapshot = {
      ...prev,
      currentStageIndex: nextIdx,
      completedStages: completed,
    };
    saveWorkflow(nextSnapshot);
    set({
      ...nextSnapshot,
      undoStack: [...state.undoStack, prev].slice(-15),
      resumePrompt: null,
    });
    useMorphStore.getState().setActiveStepIndex(nextIdx);
    useMorphStore
      .getState()
      .addToast(
        `Completed ${FAILURE_WORKFLOW_STAGES[prev.currentStageIndex].label} → ${FAILURE_WORKFLOW_STAGES[nextIdx].label}`,
        'success',
      );
  },

  markRootCause: (cause = 'Adyen US-East 502 upstream gateway timeout') => {
    const state = get();
    const prev = extractSnapshot(state);
    const completed = state.completedStages.includes(1)
      ? state.completedStages
      : [...state.completedStages, 1];
    const nextSnapshot: WorkflowSnapshot = {
      ...prev,
      markedRootCause: cause,
      completedStages: completed,
    };
    saveWorkflow(nextSnapshot);
    set({
      ...nextSnapshot,
      undoStack: [...state.undoStack, prev].slice(-15),
      resumePrompt: null,
    });
    useMorphStore
      .getState()
      .addToast(`Root cause marked: ${cause}`, 'accent');
  },

  replayWebhooks: () => {
    const state = get();
    const prev = extractSnapshot(state);
    const completed = state.completedStages.includes(2)
      ? state.completedStages
      : [...state.completedStages, 2];
    const nextSnapshot: WorkflowSnapshot = {
      ...prev,
      webhooksReplayed: true,
      completedStages: completed,
    };
    saveWorkflow(nextSnapshot);
    set({
      ...nextSnapshot,
      undoStack: [...state.undoStack, prev].slice(-15),
      resumePrompt: null,
    });
    useMorphStore
      .getState()
      .addToast('Replayed 148 queued webhooks — endpoints healthy', 'success');
  },

  retrySelectedTxs: () => {
    const state = get();
    const targets =
      state.selectedTxIds.length > 0
        ? state.selectedTxIds
        : FAILED_TRANSACTIONS.filter((t) => t.retryable).map((t) => t.id);
    const prev = extractSnapshot(state);
    const nextOverrides = { ...state.txStatusOverrides };
    for (const id of targets) {
      nextOverrides[id] = 'retried';
    }
    const nextSnapshot: WorkflowSnapshot = {
      ...prev,
      selectedTxIds: targets,
      txStatusOverrides: nextOverrides,
    };
    saveWorkflow(nextSnapshot);
    set({
      ...nextSnapshot,
      undoStack: [...state.undoStack, prev].slice(-15),
      resumePrompt: null,
    });
    useMorphStore
      .getState()
      .addToast(`Retried ${targets.length} transactions`, 'success');
  },

  escalateSelectedTxs: () => {
    const state = get();
    const targets =
      state.selectedTxIds.length > 0
        ? state.selectedTxIds
        : FAILED_TRANSACTIONS.slice(0, 2).map((t) => t.id);
    const prev = extractSnapshot(state);
    const nextOverrides = { ...state.txStatusOverrides };
    for (const id of targets) {
      nextOverrides[id] = 'escalated';
    }
    const nextSnapshot: WorkflowSnapshot = {
      ...prev,
      selectedTxIds: targets,
      txStatusOverrides: nextOverrides,
    };
    saveWorkflow(nextSnapshot);
    set({
      ...nextSnapshot,
      undoStack: [...state.undoStack, prev].slice(-15),
      resumePrompt: null,
    });
    useMorphStore
      .getState()
      .addToast(`Escalated ${targets.length} transactions to on-call`, 'warning');
  },

  resolveWorkflowIncident: () => {
    const state = get();
    const prev = extractSnapshot(state);
    const completed = Array.from(
      new Set([...state.completedStages, state.currentStageIndex, 3]),
    );
    const nextSnapshot: WorkflowSnapshot = {
      ...prev,
      incidentResolved: true,
      completedStages: completed,
    };
    saveWorkflow(nextSnapshot);
    set({
      ...nextSnapshot,
      undoStack: [...state.undoStack, prev].slice(-15),
      resumePrompt: null,
    });
    useSimulationStore.getState().resolveIncident();
    useMorphStore
      .getState()
      .addToast('Incident resolved — error rate chart recovered', 'success');
  },

  setDraftNote: (note) => {
    const state = get();
    const nextSnapshot: WorkflowSnapshot = {
      ...extractSnapshot(state),
      draftNote: note,
    };
    saveWorkflow(nextSnapshot);
    set({ draftNote: note });
  },

  undoWorkflowAction: () => {
    const state = get();
    if (state.undoStack.length === 0) return;
    const prev = state.undoStack[state.undoStack.length - 1];
    const nextStack = state.undoStack.slice(0, -1);
    saveWorkflow(prev);
    set({
      ...prev,
      undoStack: nextStack,
    });
    useMorphStore.getState().setActiveStepIndex(prev.currentStageIndex);
    useMorphStore.getState().addToast('Undid workflow action', 'neutral');
  },

  resumeInvestigation: () => {
    const saved = get().resumePrompt;
    if (!saved) return;
    set({
      currentStageIndex: saved.currentStageIndex,
      completedStages: saved.completedStages,
      selectedTxIds: saved.selectedTxIds,
      txStatusOverrides: saved.txStatusOverrides,
      markedRootCause: saved.markedRootCause,
      incidentResolved: saved.incidentResolved,
      webhooksReplayed: saved.webhooksReplayed,
      draftNote: saved.draftNote,
      resumePrompt: null,
    });
    useMorphStore.getState().submitIntent('Investigate failed transactions', {
      instant: true,
    });
    useMorphStore.getState().setActiveStepIndex(saved.currentStageIndex);
    useMorphStore
      .getState()
      .addToast(
        `Resumed investigation at ${FAILURE_WORKFLOW_STAGES[saved.currentStageIndex].label}`,
        'accent',
      );
  },

  discardResume: () => {
    clearSavedWorkflow();
    set({ resumePrompt: null });
  },

  runStageControl: (control) => {
    const state = get();
    if (control === 'Select Retryable') {
      state.selectRetryableTxs();
    } else if (control === 'Next') {
      state.advanceStage();
    } else if (control === 'Mark root cause') {
      state.markRootCause();
    } else if (control === 'Replay Failed Webhooks') {
      state.replayWebhooks();
    } else if (control === 'Retry selected') {
      state.retrySelectedTxs();
    } else if (control === 'Escalate') {
      state.escalateSelectedTxs();
    } else if (control === 'Resolve Incident') {
      state.resolveWorkflowIncident();
    }
  },
}));
