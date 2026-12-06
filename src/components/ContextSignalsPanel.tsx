import { ChevronUp, SlidersHorizontal } from 'lucide-react';
import type {
  AccessibilityMode,
  DeviceType,
  UrgencyLevel,
  UserRole,
} from '../engine/types';
import { useFeedbackStore } from '../store/feedbackStore';
import { useMorphStore } from '../store/morphStore';
import { Badge } from './ui/Badge';

interface ContextSignalsPanelProps {
  open: boolean;
  onClose: () => void;
}

type ImpactLevel = 'high' | 'medium' | 'low';

function ImpactMeter({ level }: { level: ImpactLevel }) {
  const bars = level === 'high' ? 3 : level === 'medium' ? 2 : 1;
  const color =
    level === 'high'
      ? 'bg-[#6366F1]'
      : level === 'medium'
        ? 'bg-[#10B981]'
        : 'bg-zinc-500';

  return (
    <div className="flex items-center gap-1" title={`Impact: ${level}`}>
      <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">
        {level}
      </span>
      <div className="flex items-end gap-0.5">
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={`w-1 rounded-sm ${
              n === 1 ? 'h-1.5' : n === 2 ? 'h-2.5' : 'h-3'
            } ${n <= bars ? color : 'bg-white/[0.08]'}`}
          />
        ))}
      </div>
    </div>
  );
}

const TASK_QUICK_OPTIONS = [
  { label: 'Full Dashboard', query: '' },
  { label: 'Investigate Failures', query: 'Investigate failed transactions' },
  { label: 'Fraud Response', query: 'Fraud right now' },
  { label: 'Process Refunds', query: 'Process urgent refunds queue' },
  { label: 'Settlement Check', query: 'Check ACH settlement and liquidity float' },
  { label: 'Review Revenue', query: 'Review revenue and top merchants' },
  { label: 'Executive Summary', query: 'Executive summary' },
];

export function ContextSignalsPanel({ open, onClose }: ContextSignalsPanelProps) {
  const currentSpec = useMorphStore((s) => s.currentSpec);
  const signals = useMorphStore((s) => s.signals);
  const timeline = useMorphStore((s) => s.timeline);
  const activeStepIndex = useMorphStore((s) => s.activeStepIndex);
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const setSignals = useMorphStore((s) => s.setSignals);
  const submitIntent = useMorphStore((s) => s.submitIntent);
  const setActiveStepIndex = useMorphStore((s) => s.setActiveStepIndex);

  const adaptationLog = useFeedbackStore((s) => s.adaptationLog);

  if (!open) return null;

  const isMorphed = currentSpec.intent !== 'full_dashboard';
  const currentStepName =
    currentSpec.navigation[activeStepIndex] ?? `Step ${activeStepIndex + 1}`;

  const screenInfluence =
    signals.screenSpace === 'constrained'
      ? 'Forced compact density for narrow viewport (<768px)'
      : signals.screenSpace === 'medium'
        ? 'Capped expanded cards to focused density (<1280px)'
        : 'Full 12-column grid + side rail capacity (>=1280px)';

  const a11yInfluence = a11yMode
    ? 'Large text, high contrast, 1-column stack, instant transitions'
    : signals.accessibility === 'low-vision'
      ? 'Expanded density and reduced visible widget count'
      : signals.accessibility === 'reduced-motion'
        ? 'Instant layout updates (animations disabled)'
        : 'Standard dark theme & spring layout transitions';

  return (
    <section
      aria-label="Context Signals Panel"
      className="border-b border-white/[0.08] bg-[#0D0D11]"
    >
      <div className="mx-auto max-w-[1680px] px-4 py-4 sm:px-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#6366F1]" />
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-200">
              7 Context Signals Driving Layout
            </h2>
            <Badge tone="indigo">Live Adaptive</Badge>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Collapse Context Signals panel"
            className="rounded p-1 text-zinc-500 transition-colors hover:text-zinc-200"
            title="Collapse Context Signals"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {/* 1. Task */}
          <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111114] p-2.5">
            <div>
              <div className="mb-1 flex items-center justify-between gap-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  1. Task
                </span>
                <ImpactMeter level={isMorphed ? 'high' : 'low'} />
              </div>
              <select
                aria-label="Task signal"
                value={currentSpec.intent}
                onChange={(e) => {
                  const opt = TASK_QUICK_OPTIONS.find(
                    (o) =>
                      (o.query === '' && e.target.value === 'full_dashboard') ||
                      e.target.value ===
                        (o.query.includes('failed')
                          ? 'investigate_failures'
                          : o.query.includes('Fraud')
                            ? 'fraud_response'
                            : o.query.includes('refunds')
                              ? 'process_refunds'
                              : o.query.includes('settlement')
                                ? 'settlement_check'
                                : o.query.includes('revenue')
                                  ? 'review_revenue'
                                  : 'executive_summary'),
                  );
                  if (opt) submitIntent(opt.query);
                }}
                className="w-full rounded border border-white/[0.08] bg-[#09090B] px-1.5 py-1 text-[11px] text-zinc-100"
              >
                <option value="full_dashboard">full_dashboard</option>
                <option value="investigate_failures">investigate_failures</option>
                <option value="fraud_response">fraud_response</option>
                <option value="process_refunds">process_refunds</option>
                <option value="settlement_check">settlement_check</option>
                <option value="review_revenue">review_revenue</option>
                <option value="executive_summary">executive_summary</option>
              </select>
            </div>
            <p className="mt-2 text-[10px] leading-snug text-zinc-400">
              {isMorphed
                ? `Filtered to ${currentSpec.flow.length} flow + ${currentSpec.secondary.length} rail widgets`
                : 'No active task; showing all 20 widgets'}
            </p>
          </div>

          {/* 2. Device */}
          <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111114] p-2.5">
            <div>
              <div className="mb-1 flex items-center justify-between gap-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  2. Device
                </span>
                <ImpactMeter
                  level={
                    signals.device === 'mobile'
                      ? 'high'
                      : signals.device === 'tablet'
                        ? 'medium'
                        : 'low'
                  }
                />
              </div>
              <select
                aria-label="Panel device signal"
                value={signals.device}
                onChange={(e) => setSignals({ device: e.target.value as DeviceType })}
                className="w-full rounded border border-white/[0.08] bg-[#09090B] px-1.5 py-1 text-[11px] text-zinc-100"
              >
                <option value="desktop">desktop</option>
                <option value="tablet">tablet</option>
                <option value="mobile">mobile</option>
              </select>
            </div>
            <p className="mt-2 text-[10px] leading-snug text-zinc-400">
              {signals.device === 'mobile'
                ? '1-step stepper + Back/Next + compact cards'
                : signals.device === 'tablet'
                  ? 'Softens expanded density to focused'
                  : 'Full multi-column workflow & side rail'}
            </p>
          </div>

          {/* 3. Screen Space (live resize) */}
          <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111114] p-2.5">
            <div>
              <div className="mb-1 flex items-center justify-between gap-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  3. Screen Space
                </span>
                <ImpactMeter
                  level={
                    signals.screenSpace === 'constrained'
                      ? 'high'
                      : signals.screenSpace === 'medium'
                        ? 'medium'
                        : 'low'
                  }
                />
              </div>
              <div className="rounded border border-white/[0.08] bg-[#09090B] px-2 py-1 font-mono text-[11px] text-zinc-100 tabular-nums">
                {signals.screenWidth}px · {signals.screenSpace}
              </div>
            </div>
            <p className="mt-2 text-[10px] leading-snug text-zinc-400">
              {screenInfluence}
            </p>
          </div>

          {/* 4. Interaction History */}
          <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111114] p-2.5">
            <div>
              <div className="mb-1 flex items-center justify-between gap-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  4. History
                </span>
                <ImpactMeter
                  level={
                    adaptationLog.length > 0
                      ? 'high'
                      : timeline.length > 1
                        ? 'medium'
                        : 'low'
                  }
                />
              </div>
              <div className="flex items-center justify-between rounded border border-white/[0.08] bg-[#09090B] px-2 py-1 font-mono text-[11px] text-zinc-100 tabular-nums">
                <span>{timeline.length} morphs</span>
                <span className="text-[#10B981]">{adaptationLog.length} fb</span>
              </div>
            </div>
            <p className="mt-2 text-[10px] leading-snug text-zinc-400">
              {adaptationLog.length > 0
                ? 'Learned weights actively re-ranking widgets'
                : 'Recording morph sequence & widget feedback'}
            </p>
          </div>

          {/* 5. Urgency */}
          <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111114] p-2.5">
            <div>
              <div className="mb-1 flex items-center justify-between gap-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  5. Urgency
                </span>
                <ImpactMeter
                  level={signals.urgency === 'high' ? 'high' : 'low'}
                />
              </div>
              <select
                aria-label="Panel urgency signal"
                value={signals.urgency}
                onChange={(e) => setSignals({ urgency: e.target.value as UrgencyLevel })}
                className="w-full rounded border border-white/[0.08] bg-[#09090B] px-1.5 py-1 text-[11px] text-zinc-100"
              >
                <option value="low">low</option>
                <option value="medium">medium</option>
                <option value="high">high</option>
              </select>
            </div>
            <p className="mt-2 text-[10px] leading-snug text-zinc-400">
              {signals.urgency === 'high'
                ? 'Adds +0.35 boost to SLA & fraud alert widgets'
                : 'Uses intent baseline urgency'}
            </p>
          </div>

          {/* 6. Workflow Stage */}
          <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111114] p-2.5">
            <div>
              <div className="mb-1 flex items-center justify-between gap-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  6. Stage &amp; Role
                </span>
                <ImpactMeter level={isMorphed ? 'medium' : 'low'} />
              </div>
              <div className="flex gap-1">
                <select
                  aria-label="Workflow stage selector"
                  value={activeStepIndex}
                  disabled={!isMorphed}
                  onChange={(e) => setActiveStepIndex(Number(e.target.value))}
                  className="w-1/2 rounded border border-white/[0.08] bg-[#09090B] px-1 py-1 text-[11px] text-zinc-100 disabled:opacity-50"
                >
                  {currentSpec.navigation.map((label, idx) => (
                    <option key={`${label}-${idx}`} value={idx}>
                      {isMorphed ? `${idx + 1}. ${label}` : label}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Panel role signal"
                  value={signals.role}
                  onChange={(e) => setSignals({ role: e.target.value as UserRole })}
                  className="w-1/2 rounded border border-white/[0.08] bg-[#09090B] px-1 py-1 text-[11px] text-zinc-100"
                >
                  <option value="ops-engineer">ops-eng</option>
                  <option value="executive">exec</option>
                  <option value="support-agent">support</option>
                </select>
              </div>
            </div>
            <p className="mt-2 truncate text-[10px] leading-snug text-zinc-400">
              {isMorphed
                ? `Focused: ${currentStepName} (${signals.role})`
                : `Role preset: ${signals.role}`}
            </p>
          </div>

          {/* 7. Accessibility */}
          <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111114] p-2.5">
            <div>
              <div className="mb-1 flex items-center justify-between gap-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  7. Accessibility
                </span>
                <ImpactMeter
                  level={
                    a11yMode || signals.accessibility !== 'none' ? 'high' : 'low'
                  }
                />
              </div>
              <select
                aria-label="Panel accessibility signal"
                value={signals.accessibility}
                onChange={(e) =>
                  setSignals({
                    accessibility: e.target.value as AccessibilityMode,
                  })
                }
                className="w-full rounded border border-white/[0.08] bg-[#09090B] px-1.5 py-1 text-[11px] text-zinc-100"
              >
                <option value="none">none</option>
                <option value="low-vision">low-vision</option>
                <option value="reduced-motion">reduced-motion</option>
              </select>
            </div>
            <p className="mt-2 text-[10px] leading-snug text-zinc-400">
              {a11yInfluence}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
