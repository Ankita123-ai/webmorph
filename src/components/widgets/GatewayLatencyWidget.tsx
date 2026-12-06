import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { GATEWAY_LATENCY } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { ChartTooltip } from '../ui/ChartTooltip';
import { MetricHeader } from '../ui/MetricHeader';

export function GatewayLatencyWidget({ size }: WidgetProps) {
  if (size === 'compact') {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <MetricHeader value="116 ms" secondary="P95: 241 ms" />
          <Badge tone="emerald">Healthy</Badge>
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
          <div className="rounded bg-white/[0.03] px-1.5 py-1">
            <div className="text-zinc-500">P50</div>
            <div className="font-mono font-medium text-[#10B981] tabular-nums">116ms</div>
          </div>
          <div className="rounded bg-white/[0.03] px-1.5 py-1">
            <div className="text-zinc-500">P95</div>
            <div className="font-mono font-medium text-[#6366F1] tabular-nums">241ms</div>
          </div>
          <div className="rounded bg-white/[0.03] px-1.5 py-1">
            <div className="text-zinc-500">P99</div>
            <div className="font-mono font-medium text-zinc-200 tabular-nums">418ms</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <MetricHeader value="116 ms" delta="-12ms vs 14:00" deltaPositive />
        <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
          P95 241ms · P99 418ms
        </span>
      </div>

      <div className={size === 'expanded' ? 'h-48 w-full' : 'h-36 w-full'}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <LineChart data={GATEWAY_LATENCY} margin={{ top: 6, right: 6, bottom: 0, left: -20 }}>
            <XAxis
              dataKey="time"
              tick={{ fill: '#71717A', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#71717A', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `${v}`}
            />
            <Tooltip content={<ChartTooltip valueSuffix=" ms" />} />
            <Line
              type="monotone"
              dataKey="p50"
              name="P50"
              stroke="#10B981"
              strokeWidth={1.75}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="p95"
              name="P95"
              stroke="#6366F1"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
            {size === 'expanded' && (
              <Line
                type="monotone"
                dataKey="p99"
                name="P99"
                stroke="#A1A1AA"
                strokeWidth={1.5}
                strokeDasharray="4 3"
                dot={false}
                isAnimationActive={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
