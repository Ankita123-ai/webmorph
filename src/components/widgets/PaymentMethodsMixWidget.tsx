import { PAYMENT_METHODS_MIX } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { MetricHeader } from '../ui/MetricHeader';
import { ProgressBar } from '../ui/ProgressBar';

export function PaymentMethodsMixWidget({ size }: WidgetProps) {
  const items =
    size === 'compact'
      ? PAYMENT_METHODS_MIX.slice(0, 3)
      : size === 'standard'
        ? PAYMENT_METHODS_MIX.slice(0, 5)
        : PAYMENT_METHODS_MIX;

  return (
    <div className="flex flex-col gap-2.5">
      <MetricHeader value="6 Rails" secondary="$31.3M routed" />

      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={item.method} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-200">{item.method}</span>
              <div className="flex items-center gap-2 font-mono tabular-nums">
                {size === 'expanded' && (
                  <span className="text-[11px] text-[#10B981]">
                    {item.authRate.toFixed(1)}% auth
                  </span>
                )}
                {size !== 'compact' && (
                  <span className="text-[11px] text-zinc-400">
                    ${item.volumeM.toFixed(1)}M
                  </span>
                )}
                <span className="text-zinc-200">{item.sharePct.toFixed(1)}%</span>
              </div>
            </div>
            <ProgressBar
              percent={item.sharePct}
              tone={idx % 2 === 0 ? 'indigo' : 'emerald'}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
