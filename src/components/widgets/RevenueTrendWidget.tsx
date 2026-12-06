import { useState } from 'react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { REVENUE_TREND_24H } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { ChartTooltip } from '../ui/ChartTooltip';
import { MetricHeader } from '../ui/MetricHeader';

export function RevenueTrendWidget({ size }: WidgetProps) {
  const [series, setSeries] = useState<'grossVolume' | 'netRevenue'>('grossVolume');

  const totalGross = '$31.75M';
  const totalNet = '$926.4K';

  if (size === 'compact') {
    return (
      <div className="flex flex-col gap-2">
        <MetricHeader value={totalGross} delta="+14.2%" deltaPositive />
        <div className="h-14 w-full">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <AreaChart data={REVENUE_TREND_24H} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="revCompactFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="grossVolume"
                stroke="#6366F1"
                strokeWidth={1.75}
                fill="url(#revCompactFill)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <MetricHeader
          value={series === 'grossVolume' ? totalGross : totalNet}
          delta={series === 'grossVolume' ? '+14.2%' : '+16.8%'}
          deltaPositive
        />
        {size === 'expanded' && (
          <div className="flex items-center rounded-md border border-white/[0.08] bg-[#09090B] p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setSeries('grossVolume')}
              className={`rounded px-2 py-1 font-medium transition-colors ${
                series === 'grossVolume'
                  ? 'bg-[#6366F1]/20 text-[#A5B4FC]'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Gross Volume
            </button>
            <button
              type="button"
              onClick={() => setSeries('netRevenue')}
              className={`rounded px-2 py-1 font-medium transition-colors ${
                series === 'netRevenue'
                  ? 'bg-[#10B981]/20 text-[#6EE7B7]'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Net Fee Rev
            </button>
          </div>
        )}
      </div>

      <div className={size === 'expanded' ? 'h-52 w-full' : 'h-36 w-full'}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <AreaChart data={REVENUE_TREND_24H} margin={{ top: 6, right: 6, bottom: 0, left: -18 }}>
            <defs>
              <linearGradient id="revIndigoFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366F1" stopOpacity={0.32} />
                <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="revEmeraldFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity={0.32} />
                <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="time"
              tick={{ fill: '#71717A', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              interval={size === 'expanded' ? 1 : 2}
            />
            <YAxis
              tick={{ fill: '#71717A', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => (series === 'grossVolume' ? `$${(v / 1000).toFixed(1)}M` : `$${v}K`)}
            />
            <Tooltip
              content={
                <ChartTooltip
                  valuePrefix="$"
                  valueSuffix="K"
                />
              }
            />
            <Area
              type="monotone"
              dataKey={series}
              name={series === 'grossVolume' ? 'Gross Volume' : 'Net Revenue'}
              stroke={series === 'grossVolume' ? '#6366F1' : '#10B981'}
              strokeWidth={2}
              fill={series === 'grossVolume' ? 'url(#revIndigoFill)' : 'url(#revEmeraldFill)'}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {size === 'expanded' && (
        <div className="grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-2 text-xs">
          <div className="rounded-lg bg-white/[0.02] p-2">
            <div className="text-[11px] text-zinc-500">24h Transactions</div>
            <div className="mt-0.5 font-mono font-medium text-zinc-200 tabular-nums">406,990</div>
          </div>
          <div className="rounded-lg bg-white/[0.02] p-2">
            <div className="text-[11px] text-zinc-500">Take Rate</div>
            <div className="mt-0.5 font-mono font-medium text-[#10B981] tabular-nums">2.92%</div>
          </div>
          <div className="rounded-lg bg-white/[0.02] p-2">
            <div className="text-[11px] text-zinc-500">Peak Window</div>
            <div className="mt-0.5 font-mono font-medium text-zinc-200 tabular-nums">14:00 ($4.12M)</div>
          </div>
        </div>
      )}
    </div>
  );
}
