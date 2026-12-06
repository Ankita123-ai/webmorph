import { useRef, type KeyboardEvent } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  DollarSign,
  LayoutGrid,
  ShieldAlert,
  Wallet,
} from 'lucide-react';
import { WIDGET_REGISTRY, getWidgetById } from '../registry/widgetRegistry';
import { useMorphStore } from '../store/morphStore';
import type { WidgetCategory } from '../types/widget';
import { ProgressBar } from './ui/ProgressBar';

const FULL_DASHBOARD_SECTIONS: {
  id: WidgetCategory | 'all';
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: 'all', label: 'All Widgets', icon: LayoutGrid },
  { id: 'revenue', label: 'Revenue & Auth', icon: DollarSign },
  { id: 'reliability', label: 'Reliability & SLA', icon: Activity },
  { id: 'risk', label: 'Risk & Fraud', icon: ShieldAlert },
  { id: 'settlement', label: 'Settlement & FX', icon: Wallet },
  { id: 'merchants', label: 'Merchants & KYC', icon: Building2 },
];

export function MorphSidebar() {
  const stepButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const currentSpec = useMorphStore((s) => s.currentSpec);
  const activeStepIndex = useMorphStore((s) => s.activeStepIndex);
  const setActiveStepIndex = useMorphStore((s) => s.setActiveStepIndex);
  const activeCategoryFilter = useMorphStore((s) => s.activeCategoryFilter);
  const setCategoryFilter = useMorphStore((s) => s.setCategoryFilter);

  const isFullDashboard = currentSpec.intent === 'full_dashboard';

  const handleSelectStep = (idx: number, widgetId?: string) => {
    setActiveStepIndex(idx);
    if (widgetId) {
      const target = document.querySelector(`[data-widget-id="${widgetId}"]`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleStepKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const lastIdx = currentSpec.flow.length - 1;
    let nextIdx: number | null = null;

    if (e.key === 'ArrowDown') {
      nextIdx = idx < lastIdx ? idx + 1 : 0;
    } else if (e.key === 'ArrowUp') {
      nextIdx = idx > 0 ? idx - 1 : lastIdx;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = lastIdx;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      stepButtonRefs.current[nextIdx]?.focus();
      handleSelectStep(nextIdx, currentSpec.flow[nextIdx]);
    }
  };

  if (isFullDashboard) {
    return (
      <aside
        aria-label="Dashboard Sections"
        className="w-full shrink-0 border-b border-white/[0.08] bg-[#0B0B0E] p-3 lg:w-60 lg:border-b-0 lg:border-r"
      >
        <div className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
          Sections
        </div>
        <nav className="flex flex-wrap gap-1 lg:flex-col">
          {FULL_DASHBOARD_SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const count =
              sec.id === 'all'
                ? WIDGET_REGISTRY.length
                : WIDGET_REGISTRY.filter((w) => w.category === sec.id).length;
            const active = activeCategoryFilter === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setCategoryFilter(sec.id)}
                className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                  active
                    ? 'bg-[#6366F1]/15 font-medium text-[#A5B4FC]'
                    : 'text-zinc-400 hover:bg-white/[0.03] hover:text-zinc-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5" />
                  {sec.label}
                </span>
                <span className="font-mono text-[10px] text-zinc-500 tabular-nums">
                  {count}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>
    );
  }

  const totalSteps = Math.max(1, currentSpec.flow.length);
  const progressPct = Math.round(((activeStepIndex + 1) / totalSteps) * 100);

  return (
    <aside
      aria-label="Workflow Navigation"
      className="w-full shrink-0 border-b border-white/[0.08] bg-[#0B0B0E] p-4 lg:w-64 lg:border-b-0 lg:border-r"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
          Workflow Steps
        </span>
        <span className="font-mono text-[11px] text-[#A5B4FC] tabular-nums">
          {activeStepIndex + 1} / {totalSteps}
        </span>
      </div>

      <ProgressBar percent={progressPct} tone="indigo" className="mb-4" />

      <nav className="flex flex-col gap-1.5" aria-label="Workflow steps keyboard navigation">
        {currentSpec.flow.map((widgetId, idx) => {
          const stepLabel = currentSpec.navigation[idx] ?? `Step ${idx + 1}`;
          const widgetTitle = getWidgetById(widgetId)?.title ?? widgetId;
          const isCurrent = idx === activeStepIndex;
          const isCompleted = idx < activeStepIndex;

          return (
            <button
              key={`${widgetId}-${idx}`}
              ref={(el) => {
                stepButtonRefs.current[idx] = el;
              }}
              type="button"
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => handleSelectStep(idx, widgetId)}
              onKeyDown={(e) => handleStepKeyDown(e, idx)}
              className={`group flex items-start gap-2.5 rounded-lg border p-2.5 text-left transition-colors ${
                isCurrent
                  ? 'border-[#6366F1]/50 bg-[#6366F1]/12 text-zinc-100'
                  : isCompleted
                    ? 'border-white/[0.06] bg-white/[0.02] text-zinc-300 hover:border-white/[0.12]'
                    : 'border-transparent bg-transparent text-zinc-400 hover:bg-white/[0.03] hover:text-zinc-200'
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-semibold tabular-nums ${
                  isCurrent
                    ? 'bg-[#6366F1] text-white'
                    : isCompleted
                      ? 'bg-[#10B981]/20 text-[#6EE7B7]'
                      : 'bg-white/[0.06] text-zinc-400'
                }`}
              >
                {isCompleted ? <CheckCircle2 className="h-3 w-3" /> : `0${idx + 1}`}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-medium">{stepLabel}</span>
                <span className="block truncate text-[10px] text-zinc-500">
                  {widgetTitle}
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      <p className="mt-3 text-[10px] text-zinc-500">
        Tip: use ↑ / ↓ arrow keys to step through workflow.
      </p>

      <div className="mt-3 space-y-1 border-t border-white/[0.06] pt-3 text-[11px] text-zinc-500">
        <div className="flex justify-between">
          <span>Secondary rail</span>
          <span className="font-mono text-zinc-300 tabular-nums">
            {currentSpec.secondary.length}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Hidden widgets</span>
          <span className="font-mono text-zinc-300 tabular-nums">
            {currentSpec.hidden.length}
          </span>
        </div>
      </div>
    </aside>
  );
}
