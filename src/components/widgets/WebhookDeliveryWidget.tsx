import { WEBHOOK_ENDPOINTS } from '../../data/mockPaymentsData';
import { useWorkflowStore } from '../../store/workflowStore';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';

export function WebhookDeliveryWidget({ size }: WidgetProps) {
  const webhooksReplayed = useWorkflowStore((s) => s.webhooksReplayed);

  const liveEndpoints = webhooksReplayed
    ? WEBHOOK_ENDPOINTS.map((ep) =>
        ep.status === 'degraded'
          ? {
              ...ep,
              successRate: 99.96,
              p95Ms: 138,
              queuedRetries: 0,
              status: 'healthy' as const,
            }
          : ep,
      )
    : WEBHOOK_ENDPOINTS;

  const rows =
    size === 'compact'
      ? liveEndpoints.slice(0, 2)
      : size === 'standard'
        ? liveEndpoints.slice(0, 4)
        : liveEndpoints;

  const totalQueued = liveEndpoints.reduce((acc, ep) => acc + ep.queuedRetries, 0);
  const degradedCount = liveEndpoints.filter((ep) => ep.status === 'degraded').length;

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <MetricHeader
          value={webhooksReplayed ? '99.94%' : '99.41%'}
          secondary={`${totalQueued} queued retries`}
        />
        <Badge tone={degradedCount === 0 ? 'emerald' : 'amber'}>
          {degradedCount === 0 ? 'All Healthy' : `${degradedCount} Degraded`}
        </Badge>
      </div>

      <div className="space-y-1.5">
        {rows.map((ep) => (
          <div
            key={ep.endpoint}
            className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2 text-xs"
          >
            <div className="min-w-0">
              <div className="truncate font-mono text-[11px] text-zinc-200">
                {ep.endpoint}
              </div>
              {size !== 'compact' && (
                <div className="mt-0.5 text-[11px] text-zinc-500">
                  {ep.merchant} · P95 {ep.p95Ms}ms
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {size === 'expanded' && (
                <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
                  {ep.queuedRetries} q
                </span>
              )}
              <Badge tone={ep.status === 'healthy' ? 'emerald' : 'amber'}>
                {ep.successRate.toFixed(2)}%
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
