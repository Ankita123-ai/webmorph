import { REFUNDS_QUEUE } from '../../data/mockPaymentsData';
import { useContextExtensionStore } from '../../store/contextExtensionStore';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';

export function RefundsQueueWidget({ size }: WidgetProps) {
  const filters = useContextExtensionStore((s) => s.extractedFilters);

  const filtered = REFUNDS_QUEUE.filter((item) => {
    if (
      filters.merchant &&
      !item.merchant.toLowerCase().includes(filters.merchant.toLowerCase())
    ) {
      return false;
    }
    if (filters.severity === 'urgent' && item.priority !== 'urgent') {
      return false;
    }
    return true;
  });

  const rows =
    size === 'compact'
      ? filtered.slice(0, 2)
      : size === 'standard'
        ? filtered.slice(0, 4)
        : filtered;

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <MetricHeader value="$6,161" secondary="5 queued · 3 auto-eligible" />
        <Badge tone="amber">2 SLA Urgent</Badge>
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
              <Badge tone={item.priority === 'urgent' ? 'rose' : 'neutral'}>
                {item.slaRemaining}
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
