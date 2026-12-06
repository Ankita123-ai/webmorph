import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useExplainabilityStore } from '../store/explainabilityStore';
import { useMorphStore } from '../store/morphStore';
import { useSimulationStore } from '../store/simulationStore';

export function IncidentAlertBanner() {
  const incidentActive = useSimulationStore((s) => s.incidentActive);
  const slaBreached = useSimulationStore((s) => s.slaBreached);
  const slaAlertDismissed = useSimulationStore((s) => s.slaAlertDismissed);
  const incidentProgress = useSimulationStore((s) => s.incidentProgress);
  const resolveIncident = useSimulationStore((s) => s.resolveIncident);
  const dismissSlaAlert = useSimulationStore((s) => s.dismissSlaAlert);

  const layoutLocked = useExplainabilityStore((s) => s.layoutLocked);
  const currentIntent = useMorphStore((s) => s.currentSpec.intent);
  const submitIntent = useMorphStore((s) => s.submitIntent);

  if (!incidentActive && !slaBreached) return null;

  const live5xx = (0.08 + incidentProgress * 1.76).toFixed(2);

  if (
    slaBreached &&
    !slaAlertDismissed &&
    !layoutLocked &&
    currentIntent !== 'investigate_failures'
  ) {
    return (
      <div
        role="alert"
        className="border-b border-rose-500/40 bg-rose-500/12 px-4 py-2 sm:px-6"
      >
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <span className="font-medium text-[var(--text)]">
              Error rate crossed the SLA ({live5xx}% 5xx &gt; 0.50%). Switch to incident
              mode?
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                submitIntent('Investigate failed transactions');
                dismissSlaAlert();
              }}
              className="rounded-[6px] bg-[#F43F5E] px-2.5 py-1 text-[11px] font-medium text-white hover:opacity-90"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={dismissSlaAlert}
              className="rounded-[6px] border px-2 py-1 text-[11px] font-medium text-[var(--text)]"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
            >
              Dismiss
            </button>
            <button
              type="button"
              onClick={resolveIncident}
              aria-label="Resolve simulated incident"
              className="rounded-[6px] border border-[#10B981]/40 bg-[#10B981]/15 px-2 py-1 text-[11px] font-medium text-[#10B981]"
            >
              Resolve incident
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="border-b border-rose-500/30 bg-rose-500/8 px-4 py-1.5 sm:px-6">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
          <span className="font-mono text-rose-300 tabular-nums">
            Incident Simulation Active · 5xx: {live5xx}%
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={resolveIncident}
            className="inline-flex items-center gap-1 rounded-[6px] border border-[#10B981]/40 bg-[#10B981]/15 px-2 py-0.5 text-[11px] font-medium text-[#10B981] hover:bg-[#10B981]/25"
          >
            <CheckCircle2 className="h-3 w-3" />
            Resolve incident
          </button>
          {!slaAlertDismissed && (
            <button
              type="button"
              onClick={dismissSlaAlert}
              aria-label="Dismiss incident alert"
              className="rounded p-0.5 text-[var(--muted)] hover:text-[var(--text)]"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
