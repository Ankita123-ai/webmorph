import { SETTLEMENT_BATCHES } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';

export function SettlementStatusWidget({ size }: WidgetProps) {
  const rows =
    size === 'compact'
      ? SETTLEMENT_BATCHES.slice(0, 2)
      : size === 'standard'
        ? SETTLEMENT_BATCHES.slice(0, 4)
        : SETTLEMENT_BATCHES;

  const statusTone = (status: 'settled' | 'in_flight' | 'delayed') => {
    if (status === 'settled') return 'emerald';
    if (status === 'delayed') return 'amber';
    return 'indigo';
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <MetricHeader value="$75.8M" secondary="9,895 payouts today" />
        <Badge tone="indigo">2 In-Flight</Badge>
      </div>

      <div className="space-y-1.5">
        {rows.map((batch) => (
          <div
            key={batch.batchId}
            className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2 text-xs"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate font-medium text-zinc-200">{batch.rail}</span>
                {size === 'expanded' && (
                  <span className="font-mono text-[10px] text-zinc-500">
                    {batch.batchId}
                  </span>
                )}
              </div>
              {size !== 'compact' && (
                <div className="mt-0.5 text-[11px] text-zinc-500">
                  {batch.eta} · {batch.payoutsCount.toLocaleString()} payouts
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="font-mono text-zinc-200 tabular-nums">
                {batch.currency} {batch.amountMillions.toFixed(1)}M
              </span>
              <Badge tone={statusTone(batch.status)}>
                {batch.status === 'in_flight' ? 'in-flight' : batch.status}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
