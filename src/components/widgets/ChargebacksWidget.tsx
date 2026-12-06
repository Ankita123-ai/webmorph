import { CHARGEBACK_CASES } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';

export function ChargebacksWidget({ size }: WidgetProps) {
  const rows =
    size === 'compact'
      ? CHARGEBACK_CASES.slice(0, 2)
      : size === 'standard'
        ? CHARGEBACK_CASES.slice(0, 4)
        : CHARGEBACK_CASES;

  const stageTone = (stage: 'evidence_due' | 'submitted' | 'won' | 'lost') => {
    if (stage === 'won') return 'emerald';
    if (stage === 'evidence_due') return 'amber';
    if (stage === 'lost') return 'rose';
    return 'indigo';
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <MetricHeader value="0.21%" secondary="68.4% win rate" />
        <Badge tone="amber">2 Due &lt; 5d</Badge>
      </div>

      <div className="space-y-1.5">
        {rows.map((cb) => (
          <div
            key={cb.id}
            className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2 text-xs"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate font-medium text-zinc-200">{cb.merchant}</span>
                <span className="font-mono text-[10px] text-zinc-500">RC {cb.reasonCode}</span>
              </div>
              {size === 'expanded' && (
                <div className="mt-0.5 truncate text-[11px] text-zinc-400">{cb.label}</div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="font-mono text-zinc-200 tabular-nums">
                ${cb.amount.toLocaleString()}
              </span>
              <Badge tone={stageTone(cb.stage)}>
                {cb.stage === 'evidence_due'
                  ? `${cb.daysLeft}d left`
                  : cb.stage.replace('_', ' ')}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
