import { ShieldAlert } from 'lucide-react';
import { FRAUD_ALERTS } from '../../data/mockPaymentsData';
import { useContextExtensionStore } from '../../store/contextExtensionStore';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';

export function FraudAlertsWidget({ size }: WidgetProps) {
  const filters = useContextExtensionStore((s) => s.extractedFilters);

  const filteredAlerts = FRAUD_ALERTS.filter((alert) => {
    if (
      filters.merchant &&
      !alert.merchant.toLowerCase().includes(filters.merchant.toLowerCase())
    ) {
      return false;
    }
    if (filters.severity === 'high-risk' && alert.riskScore < 85) {
      return false;
    }
    return true;
  });

  const rows =
    size === 'compact'
      ? filteredAlerts.slice(0, 2)
      : size === 'standard'
        ? filteredAlerts.slice(0, 4)
        : filteredAlerts;

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <MetricHeader value="5 Active" secondary="$6.25K exposed" />
        <Badge tone="rose">
          <ShieldAlert className="h-3 w-3" />2 Critical
        </Badge>
      </div>

      <div className="space-y-1.5">
        {rows.map((alert) => (
          <div
            key={alert.id}
            className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2 text-xs"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate font-medium text-zinc-200">{alert.merchant}</span>
                <span className="font-mono text-[10px] text-zinc-500">{alert.countryPair}</span>
              </div>
              {size !== 'compact' && (
                <p className="mt-0.5 truncate text-[11px] text-zinc-400">{alert.rule}</p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {size === 'expanded' && (
                <span className="font-mono text-[11px] text-zinc-300 tabular-nums">
                  {alert.currency} {alert.amount.toLocaleString()}
                </span>
              )}
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
                  alert.riskScore >= 88
                    ? 'bg-rose-500/15 text-rose-300'
                    : 'bg-amber-500/15 text-amber-300'
                }`}
              >
                {alert.riskScore}
              </span>
              {size !== 'compact' && (
                <Badge
                  tone={
                    alert.status === 'blocked'
                      ? 'indigo'
                      : alert.status === 'escalated'
                        ? 'rose'
                        : 'amber'
                  }
                >
                  {alert.status}
                </Badge>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
