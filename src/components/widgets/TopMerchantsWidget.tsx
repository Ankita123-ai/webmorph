import { TOP_MERCHANTS } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';

export function TopMerchantsWidget({ size }: WidgetProps) {
  const rows =
    size === 'compact'
      ? TOP_MERCHANTS.slice(0, 3)
      : size === 'standard'
        ? TOP_MERCHANTS.slice(0, 5)
        : TOP_MERCHANTS;

  return (
    <div className="flex flex-col gap-2.5">
      <MetricHeader value="$30.0M" delta="+9.8% top 6" deltaPositive secondary="94.4% share" />

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-zinc-500">
              <th className="pb-1.5 font-medium">Merchant</th>
              {size === 'expanded' && <th className="pb-1.5 font-medium">Tier</th>}
              <th className="pb-1.5 text-right font-medium">Auth</th>
              <th className="pb-1.5 text-right font-medium">24h Vol</th>
              {size !== 'compact' && <th className="pb-1.5 text-right font-medium">Delta</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {rows.map((m) => (
              <tr key={m.id} className="hover:bg-white/[0.02]">
                <td className="py-1.5 pr-2">
                  <div className="font-medium text-zinc-200">{m.name}</div>
                  {size !== 'compact' && (
                    <div className="text-[10px] text-zinc-500">{m.vertical}</div>
                  )}
                </td>
                {size === 'expanded' && (
                  <td className="py-1.5 pr-2">
                    <Badge tone={m.tier === 'Enterprise' ? 'indigo' : 'neutral'}>
                      {m.tier}
                    </Badge>
                  </td>
                )}
                <td className="py-1.5 text-right font-mono text-zinc-300 tabular-nums">
                  {m.authRate.toFixed(1)}%
                </td>
                <td className="py-1.5 text-right font-mono text-zinc-100 tabular-nums">
                  ${m.volume24h.toFixed(2)}M
                </td>
                {size !== 'compact' && (
                  <td
                    className={`py-1.5 text-right font-mono tabular-nums ${
                      m.deltaPct >= 0 ? 'text-[#10B981]' : 'text-rose-400'
                    }`}
                  >
                    {m.deltaPct >= 0 ? '+' : ''}
                    {m.deltaPct.toFixed(1)}%
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
