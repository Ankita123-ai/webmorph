import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useInteractionStore } from '../../store/interactionStore';
import { useOpsActionStore } from '../../store/opsActionStore';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';

export function FailedTransactionsWidget({ size }: WidgetProps) {
  const [onlyRetryable, setOnlyRetryable] = useState(false);
  const transactions = useOpsActionStore((s) => s.transactions);
  const recordWidgetClick = useInteractionStore((s) => s.recordWidgetClick);
  const recordFilterUse = useInteractionStore((s) => s.recordFilterUse);

  const activeFailures = transactions.filter((tx) => tx.status === 'failed');
  const retriedCount = transactions.length - activeFailures.length;
  const activeImpact = activeFailures.reduce((sum, tx) => sum + tx.amount, 0);
  const totalDisplayedCount = Math.max(0, 1842 - retriedCount);
  const remainingRetryable = activeFailures.filter((tx) => tx.retryable).length;

  const rows = onlyRetryable
    ? transactions.filter((tx) => tx.retryable)
    : transactions;

  const visibleRows =
    size === 'compact' ? rows.slice(0, 2) : size === 'standard' ? rows.slice(0, 4) : rows;

  if (size === 'compact') {
    return (
      <div className="flex flex-col gap-2">
        <MetricHeader
          value={totalDisplayedCount.toLocaleString('en-US')}
          delta={retriedCount > 0 ? `-${retriedCount} retried` : '-6.4% 1h'}
          deltaPositive
          secondary={`$${(activeImpact / 1000).toFixed(1)}K impacted`}
        />
        <div className="space-y-1.5">
          {visibleRows.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between rounded-md bg-white/[0.02] px-2 py-1 text-xs"
            >
              <span className="truncate font-medium text-zinc-200">{tx.merchant}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  tx.status === 'retried' ? 'text-[#1FA67A]' : 'text-rose-300'
                }`}
              >
                {tx.status === 'retried' ? 'retried ✓' : tx.code}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <MetricHeader
          value={`$${Math.round(activeImpact).toLocaleString('en-US')}`}
          secondary={`${activeFailures.length} active failures · ${remainingRetryable} retryable`}
        />
        {size === 'expanded' && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOnlyRetryable((prev) => !prev);
              recordFilterUse('failed-transactions');
            }}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
              onlyRetryable
                ? 'border-[#6366F1]/40 bg-[#6366F1]/15 text-[#A5B4FC]'
                : 'border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <RefreshCw className="h-3 w-3" />
            Retryable only
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-zinc-500">
              <th className="pb-1.5 font-medium">Merchant</th>
              <th className="pb-1.5 font-medium">Code</th>
              {size === 'expanded' && <th className="pb-1.5 font-medium">Gateway</th>}
              {size === 'expanded' && <th className="pb-1.5 font-medium">Method</th>}
              <th className="pb-1.5 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {visibleRows.map((tx) => (
              <tr
                key={tx.id}
                onClick={(e) => {
                  e.stopPropagation();
                  recordWidgetClick('failed-transactions');
                }}
                className="cursor-pointer hover:bg-white/[0.04]"
              >
                <td className="py-1.5 pr-2">
                  <div className="font-medium text-zinc-200">{tx.merchant}</div>
                  <div className="font-mono text-[10px] text-zinc-500">
                    {tx.id} · {tx.timestamp}
                  </div>
                </td>
                <td className="py-1.5 pr-2">
                  <Badge
                    tone={
                      tx.status === 'retried'
                        ? 'emerald'
                        : tx.code === 'gateway_502'
                          ? 'rose'
                          : 'amber'
                    }
                  >
                    {tx.status === 'retried' ? 'retried ✓' : tx.code}
                  </Badge>
                </td>
                {size === 'expanded' && (
                  <td className="py-1.5 pr-2 text-zinc-400">{tx.gateway}</td>
                )}
                {size === 'expanded' && (
                  <td className="py-1.5 pr-2 text-zinc-400">{tx.method}</td>
                )}
                <td className="py-1.5 text-right font-mono text-zinc-200 tabular-nums">
                  {tx.currency} {tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
