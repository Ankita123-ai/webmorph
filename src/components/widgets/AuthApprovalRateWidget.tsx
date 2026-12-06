import { AUTH_FUNNEL } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { MetricHeader } from '../ui/MetricHeader';
import { ProgressBar } from '../ui/ProgressBar';

export function AuthApprovalRateWidget({ size }: WidgetProps) {
  const stages = size === 'compact' ? AUTH_FUNNEL.slice(-2) : AUTH_FUNNEL;

  return (
    <div className="flex flex-col gap-2.5">
      <MetricHeader value="94.9%" delta="+0.6% 7d" deltaPositive secondary="391.7K captured" />

      <div className="space-y-2">
        {stages.map((item, idx) => (
          <div key={item.stage} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-300">{item.stage}</span>
              <div className="flex items-center gap-2 font-mono tabular-nums">
                {size === 'expanded' && (
                  <span className="text-[11px] text-zinc-500">
                    {item.count.toLocaleString()}
                  </span>
                )}
                <span className="text-zinc-200">{item.pct.toFixed(1)}%</span>
              </div>
            </div>
            <ProgressBar
              percent={item.pct}
              tone={idx === stages.length - 1 ? 'emerald' : 'indigo'}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
