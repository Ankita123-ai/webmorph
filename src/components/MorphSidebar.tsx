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
import {
  FAILURE_WORKFLOW_STAGES,
  useWorkflowStore,
} from '../store/workflowStore';
import type { WidgetCategory } from '../types/widget';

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
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const reducedMotionSignal = useMorphStore(
    (s) => s.signals.accessibility === 'reduced-motion',
  );
  const activeStepIndex = useMorphStore((s) => s.activeStepIndex);
  const setActiveStepIndex = useMorphStore((s) => s.setActiveStepIndex);
  const activeCategoryFilter = useMorphStore((s) => s.activeCategoryFilter);
  const setCategoryFilter = useMorphStore((s) => s.setCategoryFilter);

  const isFullDashboard = currentSpec.intent === 'full_dashboard';
  const isFailureWorkflow = currentSpec.intent === 'investigate_failures';
  const instantScroll = a11yMode || reducedMotionSignal;

  const completedStages = useWorkflowStore((s) => s.completedStages);
  const setStage = useWorkflowStore((s) => s.setStage);

  const handleSelectStep = (idx: number, widgetId?: string) => {
    setActiveStepIndex(idx);
    if (isFailureWorkflow) {
      setStage(idx);
    }
    if (widgetId) {
      const target = document.querySelector(`[data-widget-id="${widgetId}"]`);
      target?.scrollIntoView({
        behavior: instantScroll ? 'auto' : 'smooth',
        block: 'nearest',
      });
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
        className="w-full shrink-0 border-b bg-[var(--bg)] p-3 lg:sticky lg:top-16 lg:h-[calc(100vh-92px)] lg:w-56 lg:overflow-y-auto lg:border-b-0 lg:border-r"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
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
                className="wm-accent-transition flex items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-xs font-medium"
                style={
                  active
                    ? {
                        backgroundColor:
                          'color-mix(in srgb, var(--accent) 16%, transparent)',
                        color: 'var(--accent)',
                      }
                    : { color: 'var(--muted)' }
                }
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5" />
                  {sec.label}
                </span>
                <span className="font-mono text-[10px] text-[var(--muted)] tabular-nums">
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
      className="w-full shrink-0 border-b bg-[var(--bg)] p-3 lg:sticky lg:top-16 lg:h-[calc(100vh-92px)] lg:w-60 lg:overflow-y-auto lg:border-b-0 lg:border-r"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
          Workflow Steps
        </span>
        <span
          className="wm-accent-transition font-mono text-[11px] font-semibold tabular-nums"
          style={{ color: 'var(--accent)' }}
        >
          {activeStepIndex + 1} / {totalSteps}
        </span>
      </div>

      {/* Intent-tinted progress bar */}
      <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
        <div
          className="wm-accent-transition h-full rounded-full"
          style={{
            width: `${progressPct}%`,
            backgroundColor: 'var(--accent)',
          }}
        />
      </div>

      <nav className="flex flex-col gap-1.5" aria-label="Workflow steps keyboard navigation">
        {currentSpec.flow.map((widgetId, idx) => {
          const stepLabel = isFailureWorkflow
            ? (FAILURE_WORKFLOW_STAGES[idx]?.label ?? currentSpec.navigation[idx] ?? `Step ${idx + 1}`)
            : (currentSpec.navigation[idx] ?? `Step ${idx + 1}`);
          const widgetTitle = getWidgetById(widgetId)?.title ?? widgetId;
          const isCurrent = idx === activeStepIndex;
          const isCompleted = isFailureWorkflow
            ? completedStages.includes(idx)
            : idx < activeStepIndex;

          return (
            <button
              key={`${widgetId}-${idx}`}
              ref={(el) => {
                stepButtonRefs.current[idx] = el;
              }}
              data-workflow-step={idx}
              type="button"
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => handleSelectStep(idx, widgetId)}
              onKeyDown={(e) => handleStepKeyDown(e, idx)}
              className="wm-accent-transition group flex items-start gap-2.5 rounded-[8px] border p-2.5 text-left"
              style={
                isCurrent
                  ? {
                      borderColor:
                        'color-mix(in srgb, var(--accent) 55%, transparent)',
                      backgroundColor:
                        'color-mix(in srgb, var(--accent) 13%, transparent)',
                      color: 'var(--text)',
                    }
                  : isCompleted
                    ? {
                        borderColor: 'var(--border)',
                        backgroundColor: 'var(--surface)',
                        color: 'var(--text)',
                      }
                    : {
                        borderColor: 'transparent',
                        backgroundColor: 'transparent',
                        color: 'var(--muted)',
                      }
              }
            >
              <span
                className="wm-accent-transition mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] font-mono text-[10px] font-semibold tabular-nums"
                style={
                  isCurrent
                    ? { backgroundColor: 'var(--accent)', color: '#ffffff' }
                    : isCompleted
                      ? {
                          backgroundColor: 'rgba(16, 185, 129, 0.18)',
                          color: 'var(--success)',
                        }
                      : {
                          backgroundColor: 'var(--surface)',
                          color: 'var(--muted)',
                        }
                }
              >
                {isCompleted ? <CheckCircle2 className="h-3 w-3" /> : `0${idx + 1}`}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-medium">{stepLabel}</span>
                <span className="block truncate text-[10px] text-[var(--muted)]">
                  {widgetTitle}
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      <p className="mt-3 text-[10px] text-[var(--muted)]">
        Tip: use ↑ / ↓ arrow keys to step through workflow.
      </p>

      <div
        className="mt-3 space-y-1 border-t pt-3 text-[11px] text-[var(--muted)]"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex justify-between">
          <span>Secondary rail</span>
          <span className="font-mono text-[var(--text)] tabular-nums">
            {currentSpec.secondary.length}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Hidden widgets</span>
          <span className="font-mono text-[var(--text)] tabular-nums">
            {currentSpec.hidden.length}
          </span>
        </div>
      </div>
    </aside>
  );
}
