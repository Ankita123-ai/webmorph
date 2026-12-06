import { SLA_INCIDENTS } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';

export function SlaIncidentsWidget({ size }: WidgetProps) {
  const rows =
    size === 'compact'
      ? SLA_INCIDENTS.slice(0, 2)
      : size === 'standard'
        ? SLA_INCIDENTS.slice(0, 3)
        : SLA_INCIDENTS;

  const sevTone = (sev: 'sev2' | 'sev3' | 'resolved') => {
    if (sev === 'sev2') return 'rose';
    if (sev === 'sev3') return 'amber';
    return 'emerald';
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <MetricHeader value="99.94%" secondary="3 open incidents" />
        <Badge tone="rose">1 SEV-2</Badge>
      </div>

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
