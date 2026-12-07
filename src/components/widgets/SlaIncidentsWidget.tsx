import { useOpsActionStore } from '../../store/opsActionStore';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';

export function SlaIncidentsWidget({ size }: WidgetProps) {
  const incidents = useOpsActionStore((s) => s.incidents);
  const openCount = incidents.filter((i) => i.severity !== 'resolved').length;
  const sev2Count = incidents.filter((i) => i.severity === 'sev2').length;

  const rows =
    size === 'compact'
      ? incidents.slice(0, 2)
      : size === 'standard'
        ? incidents.slice(0, 3)
        : incidents;

  const sevTone = (sev: 'sev2' | 'sev3' | 'resolved') => {
    if (sev === 'sev2') return 'rose';
    if (sev === 'sev3') return 'amber';
    return 'emerald';
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <MetricHeader
          value={openCount === 0 ? '100.0%' : '99.94%'}
          secondary={`${openCount} open incident${openCount === 1 ? '' : 's'}`}
        />
        <Badge tone={sev2Count > 0 ? 'rose' : 'emerald'}>
          {sev2Count > 0 ? `${sev2Count} SEV-2` : 'All Resolved'}
        </Badge>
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
