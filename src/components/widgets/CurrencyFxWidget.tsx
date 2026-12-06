import { CURRENCY_EXPOSURE } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { MetricHeader } from '../ui/MetricHeader';
import { ProgressBar } from '../ui/ProgressBar';

export function CurrencyFxWidget({ size }: WidgetProps) {
  const rows =
    size === 'compact'
      ? CURRENCY_EXPOSURE.slice(0, 3)
      : size === 'standard'
        ? CURRENCY_EXPOSURE.slice(0, 4)
        : CURRENCY_EXPOSURE;

  return (
    <div className="flex flex-col gap-2.5">
      <MetricHeader value="6 CCYs" secondary="Avg spread 2.1 bps" />

      <div className="space-y-2">
        {rows.map((fx) => (
          <div key={fx.currency} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-mono font-semibold text-zinc-200">{fx.currency}</span>
                {size === 'expanded' && (
                  <span className="font-mono text-[11px] text-zinc-500">
                    {fx.fxSpreadBps.toFixed(1)} bps
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 font-mono tabular-nums">
                {size !== 'compact' && (
                  <span className="text-[11px] text-zinc-400">{fx.netPosition}</span>
                )}
                <span className="text-zinc-200">${fx.volumeM.toFixed(1)}M</span>
              </div>
            </div>
            <ProgressBar
              percent={fx.sharePct}
              tone={fx.currency === 'USD' ? 'indigo' : 'emerald'}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
