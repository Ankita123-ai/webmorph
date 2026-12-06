import {
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ERROR_RATE_SERIES } from '../../data/mockPaymentsData';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { ChartTooltip } from '../ui/ChartTooltip';
import { MetricHeader } from '../ui/MetricHeader';

export function ErrorRateWidget({ size }: WidgetProps) {
  if (size === 'compact') {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <MetricHeader value="0.46%" delta="-0.15%" deltaPositive />
          <Badge tone="emerald">Below 0.50% SLA</Badge>
        </div>
        <div className="h-12 w-full">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <LineChart data={ERROR_RATE_SERIES}>
              <Line
                type="monotone"
                dataKey="rate5xx"
                stroke="#6366F1"
                strokeWidth={1.75}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="rate4xx"
                stroke="#10B981"
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <MetricHeader value="0.08% 5xx" secondary="0.38% 4xx · SLA 0.50%" />
        <Badge tone="emerald">Recovered</Badge>
      </div>

      <div className={size === 'expanded' ? 'h-48 w-full' : 'h-36 w-full'}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <LineChart data={ERROR_RATE_SERIES} margin={{ top: 6, right: 6, bottom: 0, left: -24 }}>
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
              tickFormatter={(v: number) => `${v}%`}
            />
            <Tooltip content={<ChartTooltip valueSuffix="%" />} />
            <ReferenceLine y={0.5} stroke="#71717A" strokeDasharray="3 3" />
            <Line
              type="monotone"
              dataKey="rate4xx"
              name="4xx Client"
              stroke="#10B981"
              strokeWidth={1.75}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="rate5xx"
              name="5xx Gateway"
              stroke="#6366F1"
              strokeWidth={2}
              dot={size === 'expanded' ? { r: 2.5, fill: '#6366F1' } : false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {size === 'expanded' && (
        <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs text-zinc-400">
          <span>12:30 Spike (0.41% 5xx) traced to Adyen US-East TLS rotation</span>
          <span className="font-mono text-zinc-300">MTTR 18m</span>
        </div>
      )}
    </div>
  );
}
