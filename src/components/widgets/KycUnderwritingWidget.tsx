import { KYC_QUEUE } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';

export function KycUnderwritingWidget({ size }: WidgetProps) {
  const rows =
    size === 'compact'
      ? KYC_QUEUE.slice(0, 2)
      : size === 'standard'
        ? KYC_QUEUE.slice(0, 3)
        : KYC_QUEUE;

  const riskTone = (tier: 'low' | 'medium' | 'high') => {
    if (tier === 'high') return 'rose';
    if (tier === 'medium') return 'amber';
    return 'emerald';
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <MetricHeader value="4 Pending" secondary="$16.0M/mo pipeline" />
        <Badge tone="indigo">24h SLA</Badge>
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
                <span className="font-mono text-[10px] text-zinc-500">{item.country}</span>
              </div>
              {size !== 'compact' && (
                <div className="mt-0.5 text-[11px] text-zinc-500">
                  {item.stage.replace('_', ' ')} · {item.ageHours}h in queue
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {size === 'expanded' && (
                <span className="font-mono text-[11px] text-zinc-300 tabular-nums">
                  ${item.projectedMonthlyM.toFixed(1)}M/mo
                </span>
              )}
              <Badge tone={riskTone(item.riskTier)}>{item.riskTier}</Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
