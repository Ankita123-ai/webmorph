import { useOpsActionStore } from '../../store/opsActionStore';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';

export function RefundsQueueWidget({ size }: WidgetProps) {
  const refunds = useOpsActionStore((s) => s.refunds);
  const pending = refunds.filter((r) => r.status === 'pending');
  const pendingTotal = pending.reduce((sum, r) => sum + r.amount, 0);
  const urgentCount = pending.filter((r) => r.priority === 'urgent').length;

  const rows =
    size === 'compact'
      ? refunds.slice(0, 2)
      : size === 'standard'
        ? refunds.slice(0, 4)
        : refunds;

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <MetricHeader
          value={`$${Math.round(pendingTotal).toLocaleString('en-US')}`}
          secondary={`${pending.length} pending · ${refunds.length - pending.length} approved`}
        />
        <Badge tone={urgentCount > 0 ? 'amber' : 'emerald'}>
          {urgentCount > 0 ? `${urgentCount} SLA Urgent` : 'Queue Clear'}
        </Badge>
      </div>

      <div className="space-y-1.5">
        {rows.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2 text-xs"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate font-medium text-zinc-200">{item.merchant}</span>
                {size !== 'compact' && (
                  <span className="text-[11px] text-zinc-500">· {item.rail}</span>
                )}
              </div>
              {size === 'expanded' && (
                <div className="mt-0.5 truncate text-[11px] text-zinc-400">
                  {item.id} — {item.reason}
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="font-mono text-zinc-200 tabular-nums">
                {item.currency} {item.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
              <Badge tone={item.status === 'approved' ? 'emerald' : item.priority === 'urgent' ? 'rose' : 'neutral'}>
                {item.status === 'approved' ? 'Approved ✓' : item.slaRemaining}
              </Badge>
              {size === 'expanded' && item.autoEligible && (
                <Badge tone="emerald">Auto</Badge>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
