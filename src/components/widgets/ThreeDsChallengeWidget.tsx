import { THREE_DS_METRICS } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { MetricHeader } from '../ui/MetricHeader';
import { ProgressBar } from '../ui/ProgressBar';

export function ThreeDsChallengeWidget({ size }: WidgetProps) {
  const rows =
    size === 'compact'
      ? THREE_DS_METRICS.slice(0, 2)
      : size === 'standard'
        ? THREE_DS_METRICS.slice(0, 3)
        : THREE_DS_METRICS;

  return (
    <div className="flex flex-col gap-2.5">
      <MetricHeader value="74.2%" delta="+3.1% frictionless" deltaPositive secondary="96.8% pass" />

      <div className="space-y-2">
        {rows.map((item) => (
          <div key={item.flow} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate text-zinc-300">{item.flow}</span>
              <div className="flex shrink-0 items-center gap-2 font-mono tabular-nums">
                {size === 'expanded' && (
                  <span className="text-[11px] text-zinc-500">
                    {item.avgSeconds}s avg
                  </span>
                )}
                <span className="text-[#10B981]">{item.completionRate}%</span>
                <span className="text-zinc-400">({item.volumePct}%)</span>
              </div>
            </div>
            <ProgressBar
              percent={item.completionRate}
              tone={item.completionRate >= 90 ? 'emerald' : 'indigo'}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
