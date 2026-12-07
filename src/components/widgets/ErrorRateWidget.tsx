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
import { useOpsActionStore } from '../../store/opsActionStore';
import { useSimulationStore } from '../../store/simulationStore';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { ChartTooltip } from '../ui/ChartTooltip';
import { MetricHeader } from '../ui/MetricHeader';

export function ErrorRateWidget({ size }: WidgetProps) {
  const incidentProgress = useSimulationStore((s) => s.incidentProgress);
  const slaBreached = useSimulationStore((s) => s.slaBreached);
  const errorChartShiftFactor = useOpsActionStore((s) => s.errorChartShiftFactor);
  const chartRecovered = useOpsActionStore((s) => s.chartRecovered);

  const liveSeries = ERROR_RATE_SERIES.map((pt, idx) => {
    let rate5xx = pt.rate5xx;
    if (incidentProgress > 0 && idx >= ERROR_RATE_SERIES.length - 3) {
      const rampFactor =
        idx === ERROR_RATE_SERIES.length - 3
          ? 0.4
          : idx === ERROR_RATE_SERIES.length - 2
            ? 0.75
            : 1.0;
      const added5xx = incidentProgress * 1.76 * rampFactor;
      rate5xx += added5xx;
    }
    if (chartRecovered && idx >= ERROR_RATE_SERIES.length - 3) {
      rate5xx = Math.min(rate5xx, 0.04);
    } else if (errorChartShiftFactor > 0 && idx >= ERROR_RATE_SERIES.length - 3) {
      rate5xx = Math.max(0.05, rate5xx * (1 - errorChartShiftFactor));
    }
    return {
      ...pt,
      rate5xx: Number(rate5xx.toFixed(2)),
    };
  });

  const latest5xx = liveSeries[liveSeries.length - 1]?.rate5xx ?? 0.08;
  const latest4xx = liveSeries[liveSeries.length - 1]?.rate4xx ?? 0.38;
  const totalErr = Number((latest5xx + latest4xx).toFixed(2));

  if (size === 'compact') {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <MetricHeader
            value={`${totalErr.toFixed(2)}%`}
            delta={slaBreached ? `+${(latest5xx - 0.08).toFixed(2)}%` : '-0.15%'}
            deltaPositive={!slaBreached}
          />
          <Badge tone={slaBreached ? 'rose' : 'emerald'}>
            {slaBreached ? 'SLA Breached' : 'Below 0.50% SLA'}
          </Badge>
        </div>
        <div className="h-12 w-full">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <LineChart data={liveSeries}>
              <Line
                type="monotone"
                dataKey="rate5xx"
                stroke={slaBreached ? '#F43F5E' : '#6366F1'}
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
        <MetricHeader
          value={`${latest5xx.toFixed(2)}% 5xx`}
          secondary={`${latest4xx.toFixed(2)}% 4xx · SLA 0.50%`}
        />
        <Badge tone={slaBreached ? 'rose' : 'emerald'}>
          {slaBreached ? 'SLA Breached' : 'Recovered'}
        </Badge>
      </div>

      <div className={size === 'expanded' ? 'h-48 w-full' : 'h-36 w-full'}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <LineChart data={liveSeries} margin={{ top: 6, right: 6, bottom: 0, left: -24 }}>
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
            <ReferenceLine
              y={0.5}
              stroke={slaBreached ? '#F43F5E' : '#71717A'}
              strokeDasharray="3 3"
            />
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
              stroke={slaBreached ? '#F43F5E' : '#6366F1'}
              strokeWidth={2}
              dot={
                size === 'expanded'
                  ? { r: 2.5, fill: slaBreached ? '#F43F5E' : '#6366F1' }
                  : false
              }
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {size === 'expanded' && (
        <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs text-zinc-400">
          <span>
            {slaBreached
              ? `Active incident spike (${latest5xx.toFixed(2)}% 5xx) exceeding 0.50% SLA`
              : '12:30 Spike (0.41% 5xx) traced to Adyen US-East TLS rotation'}
          </span>
          <span className="font-mono text-zinc-300">
            {slaBreached ? 'LIVE' : 'MTTR 18m'}
          </span>
        </div>
      )}
    </div>
  );
}
