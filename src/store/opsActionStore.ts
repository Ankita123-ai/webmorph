import { create } from 'zustand';
import {
  ACQUIRER_ROUTES,
  FAILED_TRANSACTIONS,
  REFUNDS_QUEUE,
  REVENUE_TREND_24H,
  SLA_INCIDENTS,
  type AcquirerRoute,
  type FailedTransaction,
  type OpsIncident,
  type RefundItem,
} from '../data/mockPaymentsData';
import { useMorphStore } from './morphStore';
import { useSimulationStore } from './simulationStore';

export interface LiveFailedTransaction extends FailedTransaction {
  status: 'failed' | 'retried';
}

export interface LiveRefundItem extends RefundItem {
  status: 'pending' | 'approved';
}

interface OpsSnapshot {
  label: string;
  transactions: LiveFailedTransaction[];
  acquirers: AcquirerRoute[];
  incidents: OpsIncident[];
  refunds: LiveRefundItem[];
  errorChartShiftFactor: number;
  chartRecovered: boolean;
}

interface OpsActionState {
  transactions: LiveFailedTransaction[];
  acquirers: AcquirerRoute[];
  incidents: OpsIncident[];
  refunds: LiveRefundItem[];
  errorChartShiftFactor: number;
  chartRecovered: boolean;
  undoStack: OpsSnapshot[];
  retryEligibleBatch: () => void;
  shiftAcquirerTraffic: () => void;
  openSevIncident: () => void;
  markIncidentResolved: () => void;
  approveRefundBatch: () => void;
  exportCsvReport: (label?: string) => void;
  executeControlAction: (controlLabel: string) => void;
  undoLastAction: () => void;
}

function makeInitialTransactions(): LiveFailedTransaction[] {
  return FAILED_TRANSACTIONS.map((tx) => ({ ...tx, status: 'failed' }));
}

function makeInitialAcquirers(): AcquirerRoute[] {
  return ACQUIRER_ROUTES.map((r) => ({ ...r }));
}

function makeInitialIncidents(): OpsIncident[] {
  return SLA_INCIDENTS.map((inc) => ({ ...inc }));
}

function makeInitialRefunds(): LiveRefundItem[] {
  return REFUNDS_QUEUE.map((r) => ({ ...r, status: 'pending' }));
}

function createCsvContent(state: OpsActionState): string {
  const lines: string[] = [];
  lines.push('section,id_or_time,primary,detail,value,status');

  for (const tx of state.transactions) {
    lines.push(
      `failed_tx,${tx.id},"${tx.merchant}","${tx.gateway} (${tx.code})",${tx.currency} ${tx.amount},${tx.status}`,
    );
  }
  for (const ref of state.refunds) {
    lines.push(
      `refund,${ref.id},"${ref.merchant}","${ref.rail}",${ref.currency} ${ref.amount},${ref.status}`,
    );
  }
  for (const route of state.acquirers) {
    lines.push(
      `acquirer,"${route.acquirer}","${route.region}","${route.latencyMs}ms",${route.trafficPct}%,${route.status}`,
    );
  }
  for (const inc of state.incidents) {
    lines.push(
      `incident,${inc.id},"${inc.title}","${inc.rail}","${inc.duration}",${inc.severity}`,
    );
  }
  for (const rev of REVENUE_TREND_24H) {
    lines.push(
      `revenue,${rev.time},"Gross $${rev.grossVolume}K","Net $${rev.netRevenue}K",${rev.txCount} tx,recorded`,
    );
  }
  return lines.join('\n');
}

function triggerCsvDownload(filename: string, csvText: string): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function captureSnapshot(state: OpsActionState, label: string): OpsSnapshot {
  return {
    label,
    transactions: state.transactions.map((t) => ({ ...t })),
    acquirers: state.acquirers.map((a) => ({ ...a })),
    incidents: state.incidents.map((i) => ({ ...i })),
    refunds: state.refunds.map((r) => ({ ...r })),
    errorChartShiftFactor: state.errorChartShiftFactor,
    chartRecovered: state.chartRecovered,
  };
}

export const useOpsActionStore = create<OpsActionState>((set, get) => ({
  transactions: makeInitialTransactions(),
  acquirers: makeInitialAcquirers(),
  incidents: makeInitialIncidents(),
  refunds: makeInitialRefunds(),
  errorChartShiftFactor: 0,
  chartRecovered: false,
  undoStack: [],

  retryEligibleBatch: () => {
    const state = get();
    const eligibleCount = state.transactions.filter(
      (tx) => tx.retryable && tx.status === 'failed',
    ).length;
    if (eligibleCount === 0) {
      useMorphStore
        .getState()
        .addToast('All retryable transactions already queued for retry', 'neutral');
      return;
    }

    const snap = captureSnapshot(state, 'Retry eligible batch');
    set({
      transactions: state.transactions.map((tx) =>
        tx.retryable ? { ...tx, status: 'retried' } : tx,
      ),
      undoStack: [...state.undoStack, snap].slice(-15),
    });

    useMorphStore
      .getState()
      .addToast(
        `Retried ${eligibleCount} eligible failed transactions`,
        'success',
        () => get().undoLastAction(),
      );
  },

  shiftAcquirerTraffic: () => {
    const state = get();
    const snap = captureSnapshot(state, 'Shift acquirer traffic');
    const nextAcquirers: AcquirerRoute[] = state.acquirers.map((route) => {
      if (route.acquirer === 'Worldpay') {
        return {
          ...route,
          trafficPct: 2,
          latencyMs: 142,
          authRate: 96.2,
          status: 'failover',
        };
      }
      if (route.acquirer === 'Adyen') {
        return { ...route, trafficPct: 47 };
      }
      if (route.acquirer === 'Checkout.com') {
        return { ...route, trafficPct: 23 };
      }
      return route;
    });

    set({
      acquirers: nextAcquirers,
      errorChartShiftFactor: 0.45,
      chartRecovered: false,
      undoStack: [...state.undoStack, snap].slice(-15),
    });

    useMorphStore
      .getState()
      .addToast(
        'Shifted 9% Worldpay traffic to Adyen & Checkout.com · 5xx error chart dropping',
        'success',
        () => get().undoLastAction(),
      );
  },

  openSevIncident: () => {
    const state = get();
    const snap = captureSnapshot(state, 'Open SEV incident');
    const newId = `INC-${409 + state.incidents.length}`;
    const newIncident: OpsIncident = {
      id: newId,
      title: 'Manual SEV-2 Acquirer 502 Escalation',
      severity: 'sev2',
      rail: 'Card Acquiring · US/EU',
      owner: 'On-Call Ops',
      duration: 'Just opened',
      impact: 'Gateway timeout spike tracked in live triage',
    };

    set({
      incidents: [newIncident, ...state.incidents],
      chartRecovered: false,
      undoStack: [...state.undoStack, snap].slice(-15),
    });

    useMorphStore
      .getState()
      .addToast(
        `Opened incident ${newId} (SEV-2)`,
        'warning',
        () => get().undoLastAction(),
      );
  },

  markIncidentResolved: () => {
    const state = get();
    const snap = captureSnapshot(state, 'Mark resolved');
    set({
      incidents: state.incidents.map((inc) =>
        inc.severity === 'resolved'
          ? inc
          : { ...inc, severity: 'resolved', duration: 'Resolved just now' },
      ),
      chartRecovered: true,
      errorChartShiftFactor: 0.65,
      undoStack: [...state.undoStack, snap].slice(-15),
    });

    useSimulationStore.getState().resolveIncident();

    useMorphStore
      .getState()
      .addToast(
        'Incident marked resolved · Error rate chart recovered',
        'success',
        () => get().undoLastAction(),
      );
  },

  approveRefundBatch: () => {
    const state = get();
    const pendingRefunds = state.refunds.filter((r) => r.status === 'pending');
    if (pendingRefunds.length === 0) {
      useMorphStore
        .getState()
        .addToast('All queued refunds already approved', 'neutral');
      return;
    }

    const snap = captureSnapshot(state, 'Approve refund');
    const autoCount = pendingRefunds.filter((r) => r.autoEligible).length;
    set({
      refunds: state.refunds.map((r) =>
        autoCount > 0 ? (r.autoEligible ? { ...r, status: 'approved' } : r) : { ...r, status: 'approved' },
      ),
      undoStack: [...state.undoStack, snap].slice(-15),
    });

    const approvedNow = autoCount > 0 ? autoCount : pendingRefunds.length;
    useMorphStore
      .getState()
      .addToast(
        `Approved ${approvedNow} refund${approvedNow === 1 ? '' : 's'} in queue`,
        'success',
        () => get().undoLastAction(),
      );
  },

  exportCsvReport: (label = 'WebMorph Ops Report') => {
    const state = get();
    const csv = createCsvContent(state);
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    const filename = `webmorph-ops-${stamp}.csv`;
    triggerCsvDownload(filename, csv);

    useMorphStore
      .getState()
      .addToast(`Downloaded ${filename} (${label})`, 'success');
  },

  executeControlAction: (controlLabel: string) => {
    const lower = controlLabel.toLowerCase();
    const actions = get();

    if (lower.includes('retry')) {
      actions.retryEligibleBatch();
    } else if (lower.includes('shift') || lower.includes('failover') || lower.includes('routing')) {
      actions.shiftAcquirerTraffic();
    } else if (lower.includes('resolve') || lower.includes('mitigat') || lower.includes('close')) {
      actions.markIncidentResolved();
    } else if (lower.includes('sev') || lower.includes('incident') || lower.includes('escalate')) {
      actions.openSevIncident();
    } else if (lower.includes('refund') || lower.includes('approve')) {
      actions.approveRefundBatch();
    } else if (
      lower.includes('csv') ||
      lower.includes('export') ||
      lower.includes('report') ||
      lower.includes('pdf') ||
      lower.includes('snapshot')
    ) {
      actions.exportCsvReport(controlLabel);
    } else {
      useMorphStore.getState().addToast(`Executed "${controlLabel}"`, 'success');
    }
  },

  undoLastAction: () => {
    const state = get();
    if (state.undoStack.length === 0) return;
    const latest = state.undoStack[state.undoStack.length - 1];
    set({
      transactions: latest.transactions,
      acquirers: latest.acquirers,
      incidents: latest.incidents,
      refunds: latest.refunds,
      errorChartShiftFactor: latest.errorChartShiftFactor,
      chartRecovered: latest.chartRecovered,
      undoStack: state.undoStack.slice(0, -1),
    });
    useMorphStore.getState().addToast(`Undid: ${latest.label}`, 'neutral');
  },
}));
