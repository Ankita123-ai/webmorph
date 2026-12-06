import { RESERVE_LIQUIDITY } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { MetricHeader } from '../ui/MetricHeader';
import { ProgressBar } from '../ui/ProgressBar';

export function ReserveLiquidityWidget({ size }: WidgetProps) {
  const items = size === 'compact' ? RESERVE_LIQUIDITY.slice(0, 2) : RESERVE_LIQUIDITY;

  return (
    <div className="flex flex-col gap-2.5">
      <MetricHeader value="$61.0M" delta="+$3.2M float" deltaPositive secondary="1.62x coverage" />

      <div className="space-y-2">
        {items.map((pool, idx) => (
          <div
            key={pool.label}
            className="rounded-lg border border-white/[0.05] bg-white/[0.02] p-2 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium text-zinc-200">{pool.label}</span>
              <span className="font-mono font-medium text-zinc-100 tabular-nums">
                ${pool.amountM.toFixed(1)}M
              </span>
            </div>
            {size !== 'compact' && (
              <div className="mt-1.5 space-y-1">
                <ProgressBar
                  percent={pool.utilizationPct}
                  tone={idx === 2 ? 'indigo' : 'emerald'}
                />
                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span>{pool.deltaLabel}</span>
                  {size === 'expanded' && (
                    <span className="font-mono tabular-nums">{pool.utilizationPct}% cap</span>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
