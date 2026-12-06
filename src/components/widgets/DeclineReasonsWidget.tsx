import { DECLINE_REASONS } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';
import { ProgressBar } from '../ui/ProgressBar';

export function DeclineReasonsWidget({ size }: WidgetProps) {
  const rows =
    size === 'compact'
      ? DECLINE_REASONS.slice(0, 3)
      : size === 'standard'
        ? DECLINE_REASONS.slice(0, 4)
        : DECLINE_REASONS;

  const catTone = (cat: 'Issuer' | 'Risk' | 'Network' | 'Validation') => {
    if (cat === 'Network') return 'rose';
    if (cat === 'Risk') return 'amber';
    if (cat === 'Issuer') return 'indigo';
    return 'neutral';
  };

  return (
    <div className="flex flex-col gap-2.5">
      <MetricHeader value="18,770" secondary="60.2% issuer-side" />

      <div className="space-y-2">
        {rows.map((d) => (
          <div key={d.code} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="truncate font-mono text-[11px] text-zinc-200">
                  {d.code}
                </span>
                {size === 'expanded' && (
                  <Badge tone={catTone(d.category)}>{d.category}</Badge>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2 font-mono tabular-nums">
                {size !== 'compact' && (
                  <span className="text-[11px] text-zinc-500">
                    {d.count.toLocaleString()}
                  </span>
                )}
                <span className="text-zinc-200">{d.sharePct.toFixed(1)}%</span>
              </div>
            </div>
            <ProgressBar
              percent={d.sharePct}
              tone={d.category === 'Network' ? 'muted' : 'indigo'}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
