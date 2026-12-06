import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RETRY_RECOVERY_STATS } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { ChartTooltip } from '../ui/ChartTooltip';
import { MetricHeader } from '../ui/MetricHeader';

export function RetryRecoveryWidget({ size }: WidgetProps) {
  if (size === 'compact') {
    return (
      <div className="flex flex-col gap-2">
        <MetricHeader value="$482K" delta="+3,264 tx" deltaPositive secondary="67.7% cumulative" />
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          <div className="rounded bg-white/[0.03] px-2 py-1">
            <div className="text-[10px] text-zinc-500">1st Retry (+15m)</div>
            <div className="font-mono font-medium text-[#10B981] tabular-nums">34.0%</div>
          </div>
          <div className="rounded bg-white/[0.03] px-2 py-1">
            <div className="text-[10px] text-zinc-500">2nd Retry (+6h)</div>
            <div className="font-mono font-medium text-[#6366F1] tabular-nums">28.0%</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <MetricHeader value="$482.4K" delta="3,264 recovered" deltaPositive secondary="67.7% net save" />

      <div className={size === 'expanded' ? 'h-44 w-full' : 'h-32 w-full'}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <BarChart data={RETRY_RECOVERY_STATS} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <XAxis
              dataKey="attempt"
              tick={{ fill: '#71717A', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: string) => v.replace('Attempt ', '')}
            />
            <YAxis
              tick={{ fill: '#71717A', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `${v}%`}
            />
            <Tooltip content={<ChartTooltip valueSuffix="%" />} />
            <Bar
              dataKey="recoveryRate"
              name="Recovery Rate"
              fill="#10B981"
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {size === 'expanded' && (
        <div className="grid grid-cols-4 gap-2 border-t border-white/[0.06] pt-2 text-[11px]">
          {RETRY_RECOVERY_STATS.map((row) => (
            <div key={row.attempt} className="rounded bg-white/[0.02] p-1.5">
              <div className="truncate text-zinc-500">{row.attempt}</div>
              <div className="mt-0.5 font-mono text-zinc-200 tabular-nums">
                {row.recovered}/{row.eligible}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
