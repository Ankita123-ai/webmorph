import { useOpsActionStore } from '../../store/opsActionStore';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';
import { ProgressBar } from '../ui/ProgressBar';

export function AcquirerRoutingWidget({ size }: WidgetProps) {
  const acquirers = useOpsActionStore((s) => s.acquirers);
  const worldpayRoute = acquirers.find((r) => r.acquirer === 'Worldpay');
  const rows = size === 'compact' ? acquirers.slice(0, 2) : acquirers;

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <MetricHeader value="4 Acquirers" secondary="Auto-failover ON" />
        <Badge tone={worldpayRoute?.status === 'degraded' ? 'amber' : 'emerald'}>
          Worldpay {worldpayRoute?.trafficPct ?? 11}%
        </Badge>
      </div>

      <div className="space-y-2">
        {rows.map((route) => (
          <div key={route.acquirer} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="truncate font-medium text-zinc-200">{route.acquirer}</span>
                {size === 'expanded' && (
                  <span className="text-[11px] text-zinc-500">{route.region}</span>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2 font-mono tabular-nums">
                {size !== 'compact' && (
                  <span className="text-[11px] text-zinc-400">
                    {route.authRate}% · {route.latencyMs}ms
                  </span>
                )}
                <Badge tone={route.status === 'optimal' ? 'emerald' : 'amber'}>
                  {route.trafficPct}%
                </Badge>
              </div>
            </div>
            <ProgressBar
              percent={route.trafficPct}
              tone={route.status === 'optimal' ? 'indigo' : 'muted'}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
