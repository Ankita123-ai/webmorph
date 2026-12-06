import { useState } from 'react';
import { Check, RefreshCw } from 'lucide-react';
import { FAILED_TRANSACTIONS } from '../../data/mockPaymentsData';
import { useContextExtensionStore } from '../../store/contextExtensionStore';
import { useInteractionStore } from '../../store/interactionStore';
import { useWorkflowStore } from '../../store/workflowStore';
import type { WidgetProps } from '../../types/widget';
import { Badge } from '../ui/Badge';
import { MetricHeader } from '../ui/MetricHeader';

export function FailedTransactionsWidget({ size }: WidgetProps) {
  const [onlyRetryable, setOnlyRetryable] = useState(false);
  const recordWidgetClick = useInteractionStore((s) => s.recordWidgetClick);
  const recordFilterUse = useInteractionStore((s) => s.recordFilterUse);
  const filters = useContextExtensionStore((s) => s.extractedFilters);

  const selectedTxIds = useWorkflowStore((s) => s.selectedTxIds);
  const txStatusOverrides = useWorkflowStore((s) => s.txStatusOverrides);
  const toggleTxSelection = useWorkflowStore((s) => s.toggleTxSelection);

  const entityFiltered = FAILED_TRANSACTIONS.filter((tx) => {
    if (
      filters.merchant &&
      !tx.merchant.toLowerCase().includes(filters.merchant.toLowerCase())
    ) {
      return false;
    }
    if (
      filters.gateway &&
      !tx.gateway.toLowerCase().includes(filters.gateway.toLowerCase())
    ) {
      return false;
    }
    if (filters.severity === '5xx' && tx.code !== 'gateway_502') {
      return false;
    }
    if (filters.timeWindow === 'last 15m' && tx.timestamp < '14:18:00') {
      return false;
    }
    if (filters.timeWindow === 'last hour' && tx.timestamp < '14:15:00') {
      return false;
    }
    return true;
  });

  const rows = onlyRetryable
    ? entityFiltered.filter((tx) => tx.retryable)
    : entityFiltered;

  const hasActiveFilter = Boolean(
    filters.merchant || filters.gateway || filters.timeWindow || filters.severity,
  );

  const visibleRows =
    size === 'compact' ? rows.slice(0, 2) : size === 'standard' ? rows.slice(0, 4) : rows;

  if (size === 'compact') {
    return (
      <div className="flex flex-col gap-2">
        <MetricHeader
          value={hasActiveFilter ? `${rows.length} match` : '1,842'}
          delta="-6.4% 1h"
          deltaPositive
          secondary={
            selectedTxIds.length > 0
              ? `${selectedTxIds.length} selected`
              : hasActiveFilter
                ? `${rows.length}/${FAILED_TRANSACTIONS.length} filtered`
                : '$16.6K impacted'
          }
        />
        <div className="space-y-1.5">
          {visibleRows.length === 0 ? (
            <div className="text-[11px] text-zinc-500">No matching failed transactions</div>
          ) : (
            visibleRows.map((tx) => {
              const status = txStatusOverrides[tx.id];
              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-md bg-white/[0.02] px-2 py-1 text-xs"
                >
                  <span className="truncate font-medium text-zinc-200">{tx.merchant}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      status === 'retried' ? 'text-[#10B981]' : 'text-rose-300'
                    }`}
                  >
                    {status ? status : tx.code}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <MetricHeader
          value={
            hasActiveFilter
              ? `${rows.length} of ${FAILED_TRANSACTIONS.length}`
              : '$16,667'
          }
          secondary={
            selectedTxIds.length > 0
              ? `${selectedTxIds.length} selected · ${Object.keys(txStatusOverrides).length} updated`
              : hasActiveFilter
                ? `Filtered: ${[filters.gateway, filters.merchant, filters.timeWindow, filters.severity].filter(Boolean).join(' · ')}`
                : '6 recent failures · 4 retryable'
          }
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

      {visibleRows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-white/[0.08] p-3 text-xs text-zinc-500">
          No failed transactions match the active entity filters.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-zinc-500">
                <th className="w-6 pb-1.5 font-medium" aria-label="Select row" />
                <th className="pb-1.5 font-medium">Merchant</th>
                <th className="pb-1.5 font-medium">Code / Status</th>
                {size === 'expanded' && <th className="pb-1.5 font-medium">Gateway</th>}
                {size === 'expanded' && <th className="pb-1.5 font-medium">Method</th>}
                <th className="pb-1.5 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {visibleRows.map((tx) => {
                const isSelected = selectedTxIds.includes(tx.id);
                const status = txStatusOverrides[tx.id];

                return (
                  <tr
                    key={tx.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleTxSelection(tx.id);
                      recordWidgetClick('failed-transactions');
                    }}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#6366F1]/10' : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <td className="py-1.5 pr-1.5">
                      <span
                        aria-hidden="true"
                        className={`flex h-3.5 w-3.5 items-center justify-center rounded border ${
                          isSelected
                            ? 'border-[#6366F1] bg-[#6366F1] text-white'
                            : 'border-white/[0.2] bg-transparent'
                        }`}
                      >
                        {isSelected && <Check className="h-2.5 w-2.5" />}
                      </span>
                    </td>
                    <td className="py-1.5 pr-2">
                      <div className="font-medium text-zinc-200">{tx.merchant}</div>
                      <div className="font-mono text-[10px] text-zinc-500">
                        {tx.id} · {tx.timestamp}
                      </div>
                    </td>
                    <td className="py-1.5 pr-2">
                      {status === 'retried' ? (
                        <Badge tone="emerald">Retried ✓</Badge>
                      ) : status === 'escalated' ? (
                        <Badge tone="amber">Escalated</Badge>
                      ) : (
                        <Badge tone={tx.code === 'gateway_502' ? 'rose' : 'amber'}>
                          {tx.code}
                        </Badge>
                      )}
                    </td>
                    {size === 'expanded' && (
                      <td className="py-1.5 pr-2 text-zinc-400">{tx.gateway}</td>
                    )}
                    {size === 'expanded' && (
                      <td className="py-1.5 pr-2 text-zinc-400">{tx.method}</td>
                    )}
                    <td className="py-1.5 text-right font-mono text-zinc-200 tabular-nums">
                      {tx.currency}{' '}
                      {tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
