import { SLA_INCIDENTS } from '../../data/mockPaymentsData';
import { useWorkflowStore } from '../../store/workflowStore';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';

export function SlaIncidentsWidget({ size }: WidgetProps) {
  const markedRootCause = useWorkflowStore((s) => s.markedRootCause);
  const incidentResolved = useWorkflowStore((s) => s.incidentResolved);

  const liveIncidents = SLA_INCIDENTS.map((inc) => {
    if (incidentResolved && inc.severity !== 'resolved') {
      return {
        ...inc,
        severity: 'resolved' as const,
        duration: 'Closed just now',
      };
    }
    return inc;
  });

  const rows =
    size === 'compact'
      ? liveIncidents.slice(0, 2)
      : size === 'standard'
        ? liveIncidents.slice(0, 3)
        : liveIncidents;

  const openCount = liveIncidents.filter((i) => i.severity !== 'resolved').length;

  const sevTone = (sev: 'sev2' | 'sev3' | 'resolved') => {
    if (sev === 'sev2') return 'rose';
    if (sev === 'sev3') return 'amber';
    return 'emerald';
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <MetricHeader
          value={incidentResolved ? '99.99%' : '99.94%'}
          secondary={`${openCount} open incidents`}
        />
        <Badge tone={incidentResolved ? 'emerald' : 'rose'}>
          {incidentResolved ? 'All Resolved' : '1 SEV-2'}
        </Badge>
      </div>

      {markedRootCause && (
        <div className="rounded-md border border-[#6366F1]/40 bg-[#6366F1]/12 px-2.5 py-1.5 text-[11px] text-[#A5B4FC]">
          Root Cause: {markedRootCause}
        </div>
      )}

      <div className="space-y-1.5">
        {rows.map((inc) => (
          <div
            key={inc.id}
            className="rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="font-mono text-[10px] text-zinc-500">{inc.id}</span>
                <span className="truncate font-medium text-zinc-200">{inc.title}</span>
              </div>
              <Badge tone={sevTone(inc.severity)}>{inc.severity.toUpperCase()}</Badge>
            </div>
            {size !== 'compact' && (
              <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                <span className="truncate">{inc.impact}</span>
                {size === 'expanded' && (
                  <span className="shrink-0 font-mono text-zinc-500">
                    {inc.owner} · {inc.duration}
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
