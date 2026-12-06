import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BarChart3,
  Braces,
  CheckCircle2,
  Cpu,
  FlaskConical,
  GitCompareArrows,
  HelpCircle,
  History,
  Monitor,
  Pin,
  Radio,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react';
import type {
  AccessibilityMode,
  DeviceType,
  UrgencyLevel,
  UserRole,
} from '../engine/types';
import { getWidgetById } from '../registry/widgetRegistry';
import { useContextExtensionStore } from '../store/contextExtensionStore';
import { useExplainabilityStore } from '../store/explainabilityStore';
import { useFeedbackStore } from '../store/feedbackStore';
import { useInteractionStore } from '../store/interactionStore';
import { useMorphStore } from '../store/morphStore';
import { useSimulationStore, type DeviceFrameMode } from '../store/simulationStore';
import { EvalPanelContent } from './EvalPanelContent';
import { Badge } from './ui/Badge';
import { ProgressBar } from './ui/ProgressBar';

export type RightDrawerTab =
  | 'signals'
  | 'why'
  | 'diff'
  | 'log'
  | 'eval'
  | 'developer'
  | 'simulator';

interface RightDrawerProps {
  open: boolean;
  activeTab: RightDrawerTab;
  onTabChange: (tab: RightDrawerTab) => void;
  onClose: () => void;
}

const TABS: {
  id: RightDrawerTab;
  label: string;
  shortcut: string;
  icon: typeof SlidersHorizontal;
}[] = [
  { id: 'signals', label: 'Signals', shortcut: 'S', icon: SlidersHorizontal },
  { id: 'why', label: 'Why', shortcut: 'W', icon: HelpCircle },
  { id: 'diff', label: 'Diff', shortcut: 'M', icon: GitCompareArrows },
  { id: 'log', label: 'Log', shortcut: 'L', icon: History },
  { id: 'eval', label: 'Eval', shortcut: 'E', icon: BarChart3 },
  { id: 'developer', label: 'JSON', shortcut: 'D', icon: Braces },
  { id: 'simulator', label: 'Lab', shortcut: 'I', icon: FlaskConical },
];

const TIER_TONE = {
  flow: 'indigo',
  secondary: 'neutral',
  hidden: 'rose',
} as const;

const PERSONA_LABEL: Record<string, string> = {
  'ops-engineer': 'Ops Engineer',
  executive: 'Executive',
  'support-agent': 'Support Agent',
};

const ACTION_TONE_MAP = {
  pin: 'indigo',
  unpin: 'neutral',
  hide: 'rose',
  not_useful: 'amber',
  layout_up: 'emerald',
  layout_down: 'rose',
  intent_confirmed: 'emerald',
  intent_rejected: 'rose',
} as const;

const TASK_QUICK_OPTIONS = [
  { id: 'full_dashboard', query: '' },
  { id: 'investigate_failures', query: 'Investigate failed transactions' },
  { id: 'fraud_response', query: 'Fraud right now' },
  { id: 'process_refunds', query: 'Process urgent refunds queue' },
  { id: 'settlement_check', query: 'Check ACH settlement and liquidity float' },
  { id: 'review_revenue', query: 'Review revenue and top merchants' },
  { id: 'executive_summary', query: 'Executive summary' },
];

export function RightDrawer({
  open,
  activeTab,
  onTabChange,
  onClose,
}: RightDrawerProps) {
  const [whyNotQuery, setWhyNotQuery] = useState('');

  const currentSpec = useMorphStore((s) => s.currentSpec);
  const signals = useMorphStore((s) => s.signals);
  const history = useMorphStore((s) => s.history);
  const timeline = useMorphStore((s) => s.timeline);
  const activeStepIndex = useMorphStore((s) => s.activeStepIndex);
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const setSignals = useMorphStore((s) => s.setSignals);
  const submitIntent = useMorphStore((s) => s.submitIntent);
  const setActiveStepIndex = useMorphStore((s) => s.setActiveStepIndex);
  const recomputeWithFeedback = useMorphStore((s) => s.recomputeWithFeedback);
  const addToast = useMorphStore((s) => s.addToast);

  const adaptationLog = useFeedbackStore((s) => s.adaptationLog);
  const hideCounts = useFeedbackStore((s) => s.counts[currentSpec.intent]);
  const resetLearning = useFeedbackStore((s) => s.resetLearning);

  const lastDiff = useExplainabilityStore((s) => s.lastDiff);
  const compoundBlend = useContextExtensionStore((s) => s.compoundBlend);
  const autoDetected = useContextExtensionStore((s) => s.autoDetected);
  const a11yOverrides = useContextExtensionStore((s) => s.overrides);
  const setA11yOverride = useContextExtensionStore((s) => s.setOverride);

  const incidentActive = useSimulationStore((s) => s.incidentActive);
  const incidentProgress = useSimulationStore((s) => s.incidentProgress);
  const slaBreached = useSimulationStore((s) => s.slaBreached);
  const deviceFrame = useSimulationStore((s) => s.deviceFrame);
  const startIncident = useSimulationStore((s) => s.startIncident);
  const resolveIncident = useSimulationStore((s) => s.resolveIncident);
  const setDeviceFrame = useSimulationStore((s) => s.setDeviceFrame);

  const dwellMsByWidget = useInteractionStore((s) => s.dwellMsByWidget);
  const clicksByWidget = useInteractionStore((s) => s.clicksByWidget);
  const filterUsesByWidget = useInteractionStore((s) => s.filterUsesByWidget);
  const resetInteractions = useInteractionStore((s) => s.resetInteractions);

  const visibleCutoff = (() => {
    const visibleScores = currentSpec.scoreBreakdowns
      .filter((b) => b.tier !== 'hidden')
      .map((b) => b.finalScore);
    if (visibleScores.length === 0) return 0.45;
    return Math.min(...visibleScores);
  })();

  const hiddenBreakdowns = currentSpec.scoreBreakdowns.filter((b) => {
    if (b.tier !== 'hidden') return false;
    const title = getWidgetById(b.widgetId)?.title ?? b.widgetId;
    const q = whyNotQuery.trim().toLowerCase();
    if (!q) return true;
    return title.toLowerCase().includes(q) || b.widgetId.toLowerCase().includes(q);
  });
  const reducedMotion = a11yMode || signals.accessibility === 'reduced-motion';
  const confidencePct = Math.round(currentSpec.confidence * 100);
  const isMorphed = currentSpec.intent !== 'full_dashboard';

  const handleResetLearning = () => {
    resetLearning();
    recomputeWithFeedback();
    addToast('Learning weights reset', 'neutral');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          aria-label="Panels Drawer"
          initial={{ opacity: 0, x: reducedMotion ? 0 : 28 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: reducedMotion ? 0 : 28 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.22 }}
          className="fixed bottom-7 right-0 top-14 z-40 flex w-full max-w-md flex-col border-l shadow-2xl backdrop-blur-md sm:top-16"
          style={{
            borderColor: 'var(--border-strong)',
            backgroundColor: 'color-mix(in srgb, var(--surface) 96%, transparent)',
            boxShadow: 'var(--shadow-elevated)',
          }}
        >
          {/* Drawer Header & Tabs */}
          <div
            className="flex items-center justify-between gap-2 border-b px-3 py-2"
            style={{ borderColor: 'var(--border)' }}
          >
            <div
              className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto no-scrollbar"
              role="tablist"
              aria-label="Inspector panels"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onTabChange(tab.id)}
                    title={`${tab.label} (${tab.shortcut})`}
                    className="wm-accent-transition inline-flex shrink-0 items-center gap-1 rounded-[7px] px-2 py-1 text-[11px] font-medium"
                    style={
                      active
                        ? {
                            backgroundColor:
                              'color-mix(in srgb, var(--accent) 18%, transparent)',
                            color: 'var(--accent)',
                          }
                        : { color: 'var(--muted)' }
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                    <kbd className="hidden font-mono text-[9px] opacity-70 sm:inline">
                      {tab.shortcut}
                    </kbd>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close panels drawer"
              title="Close (Esc)"
              className="rounded-[6px] p-1 text-[var(--muted)] hover:text-[var(--text)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'signals' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    7 Context Signals
                  </span>
                  <Badge tone="indigo">Live Adaptive</Badge>
                </div>

                {/* 1. Task */}
                <div className="wm-card space-y-1.5 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[var(--text)]">
                      1. Task
                    </span>
                    <Badge tone={isMorphed ? 'indigo' : 'neutral'}>
                      {isMorphed ? 'high impact' : 'low impact'}
                    </Badge>
                  </div>
                  <select
                    aria-label="Task signal"
                    value={currentSpec.intent}
                    onChange={(e) => {
                      const opt = TASK_QUICK_OPTIONS.find((o) => o.id === e.target.value);
                      if (opt) submitIntent(opt.query);
                    }}
                    className="w-full rounded-[6px] border bg-[var(--bg)] px-2 py-1 font-mono text-xs text-[var(--text)]"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    {TASK_QUICK_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.id}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-[var(--muted)]">
                    {isMorphed
                      ? `Focused on ${currentSpec.flow.length} flow + ${currentSpec.secondary.length} supporting widgets`
                      : 'No active task; showing all 20 widgets'}
                  </p>
                </div>

                {/* 2. Device */}
                <div className="wm-card space-y-1.5 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[var(--text)]">
                      2. Device
                    </span>
                    <Badge tone={signals.device === 'mobile' ? 'indigo' : 'neutral'}>
                      {signals.device}
                    </Badge>
                  </div>
                  <select
                    aria-label="Panel device signal"
                    value={signals.device}
                    onChange={(e) => setSignals({ device: e.target.value as DeviceType })}
                    className="w-full rounded-[6px] border bg-[var(--bg)] px-2 py-1 font-mono text-xs text-[var(--text)]"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <option value="desktop">desktop</option>
                    <option value="tablet">tablet</option>
                    <option value="mobile">mobile</option>
                  </select>
                  <p className="text-[11px] text-[var(--muted)]">
                    {signals.device === 'mobile'
                      ? 'Compact density + single-step Back/Next stepper'
                      : signals.device === 'tablet'
                        ? 'Caps expanded density to focused'
                        : 'Multi-column workflow & supporting rail'}
                  </p>
                </div>

                {/* 3. Screen Space */}
                <div className="wm-card space-y-1.5 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[var(--text)]">
                      3. Screen Space
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text)] tabular-nums">
                      {signals.screenWidth}px · {signals.screenSpace}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--muted)]">
                    Live viewport width auto-adjusts density &amp; column count on resize.
                  </p>
                </div>

                {/* 4. Interaction History */}
                <div className="wm-card space-y-1.5 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[var(--text)]">
                      4. Interaction History
                    </span>
                    <span className="font-mono text-[11px] text-[#10B981] tabular-nums">
                      {timeline.length} morphs · {adaptationLog.length} fb
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--muted)]">
                    {adaptationLog.length > 0
                      ? 'Learned Pin/Hide/Vote weights actively re-rank widgets.'
                      : 'Tracking morph timeline and per-intent widget feedback.'}
                  </p>
                </div>

                {/* 5. Urgency */}
                <div className="wm-card space-y-1.5 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[var(--text)]">
                      5. Urgency
                    </span>
                    <Badge tone={signals.urgency === 'high' ? 'rose' : 'neutral'}>
                      {signals.urgency}
                    </Badge>
                  </div>
                  <select
                    aria-label="Panel urgency signal"
                    value={signals.urgency}
                    onChange={(e) => setSignals({ urgency: e.target.value as UrgencyLevel })}
                    className="w-full rounded-[6px] border bg-[var(--bg)] px-2 py-1 font-mono text-xs text-[var(--text)]"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <option value="low">low</option>
                    <option value="medium">medium</option>
                    <option value="high">high</option>
                  </select>
                  <p className="text-[11px] text-[var(--muted)]">
                    {signals.urgency === 'high'
                      ? 'Boosts SLA incidents & fraud alerts (+0.35)'
                      : 'Uses baseline intent urgency'}
                  </p>
                </div>

                {/* 6. Workflow Stage & Role */}
                <div className="wm-card space-y-1.5 p-3">
                  <span className="text-[11px] font-semibold text-[var(--text)]">
                    6. Workflow Stage &amp; Persona
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      aria-label="Workflow stage selector"
                      value={activeStepIndex}
                      disabled={!isMorphed}
                      onChange={(e) => setActiveStepIndex(Number(e.target.value))}
                      className="rounded-[6px] border bg-[var(--bg)] px-2 py-1 font-mono text-xs text-[var(--text)] disabled:opacity-50"
                      style={{ borderColor: 'var(--border)' }}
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
                      className="rounded-[6px] border bg-[var(--bg)] px-2 py-1 font-mono text-xs text-[var(--text)]"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <option value="ops-engineer">ops-engineer</option>
                      <option value="executive">executive</option>
                      <option value="support-agent">support-agent</option>
                    </select>
                  </div>
                </div>

                {/* 7. Accessibility & Auto-Detected Environment Signals */}
                <div className="wm-card space-y-2 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[var(--text)]">
                      7. Accessibility
                    </span>
                    <Badge
                      tone={
                        autoDetected.reducedMotion ||
                        autoDetected.highContrast ||
                        autoDetected.coarsePointer
                          ? 'emerald'
                          : 'neutral'
                      }
                    >
                      Auto-detected
                    </Badge>
                  </div>
                  <select
                    aria-label="Panel accessibility signal"
                    value={signals.accessibility}
                    onChange={(e) =>
                      setSignals({
                        accessibility: e.target.value as AccessibilityMode,
                      })
                    }
                    className="w-full rounded-[6px] border bg-[var(--bg)] px-2 py-1 font-mono text-xs text-[var(--text)]"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <option value="none">none</option>
                    <option value="low-vision">low-vision</option>
                    <option value="reduced-motion">reduced-motion</option>
                  </select>

                  <div className="space-y-1 pt-1 text-[10px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--muted)]">
                        prefers-reduced-motion:{' '}
                        <span className="font-mono text-[var(--text)]">
                          {autoDetected.reducedMotion ? 'reduce' : 'no-preference'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setA11yOverride(
                            'reducedMotion',
                            (a11yOverrides.reducedMotion ?? autoDetected.reducedMotion)
                              ? false
                              : true,
                          )
                        }
                        className="rounded border px-1.5 py-0.5 font-mono text-[9px] text-[var(--text)]"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        {a11yOverrides.reducedMotion === null ? 'Auto' : 'Override'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--muted)]">
                        prefers-contrast:{' '}
                        <span className="font-mono text-[var(--text)]">
                          {autoDetected.highContrast ? 'more' : 'normal'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setA11yOverride(
                            'highContrast',
                            (a11yOverrides.highContrast ?? autoDetected.highContrast)
                              ? false
                              : true,
                          )
                        }
                        className="rounded border px-1.5 py-0.5 font-mono text-[9px] text-[var(--text)]"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        {a11yOverrides.highContrast === null ? 'Auto' : 'Override'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--muted)]">
                        pointer: coarse (44px):{' '}
                        <span className="font-mono text-[var(--text)]">
                          {autoDetected.coarsePointer ? 'touch' : 'fine'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setA11yOverride(
                            'coarsePointer',
                            (a11yOverrides.coarsePointer ?? autoDetected.coarsePointer)
                              ? false
                              : true,
                          )
                        }
                        className="rounded border px-1.5 py-0.5 font-mono text-[9px] text-[var(--text)]"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        {a11yOverrides.coarsePointer === null ? 'Auto' : 'Override'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'why' && (
              <div className="space-y-3">
                <div className="wm-card space-y-2 p-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                      <Cpu className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                      Inferred Intent
                    </span>
                    <Badge tone={isMorphed ? 'indigo' : 'neutral'}>
                      {currentSpec.intent}
                    </Badge>
                  </div>
                  <div className="text-sm font-semibold text-[var(--text)]">
                    {currentSpec.label}
                  </div>
                  {compoundBlend && (
                    <div
                      className="rounded-[8px] border p-2 text-[11px]"
                      style={{
                        borderColor:
                          'color-mix(in srgb, var(--accent) 45%, var(--border))',
                        backgroundColor:
                          'color-mix(in srgb, var(--accent) 10%, transparent)',
                      }}
                    >
                      <span className="font-semibold text-[var(--text)]">
                        Compound Intent Blend:
                      </span>{' '}
                      <span className="text-[var(--muted)]">
                        Merged <strong className="text-[var(--text)]">{compoundBlend.primaryLabel}</strong> +{' '}
                        <strong className="text-[var(--text)]">{compoundBlend.secondaryLabel}</strong>{' '}
                        with deduplicated steps because both scored closely.
                      </span>
                    </div>
                  )}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-[var(--muted)]">
                      <span>Confidence</span>
                      <span className="font-mono text-[var(--text)] tabular-nums">
                        {confidencePct}%
                      </span>
                    </div>
                    <ProgressBar
                      percent={confidencePct}
                      tone={confidencePct >= 30 ? 'emerald' : 'muted'}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <Badge tone="indigo">
                      persona: {PERSONA_LABEL[signals.role] ?? signals.role}
                    </Badge>
                    <Badge tone={currentSpec.urgency === 'high' ? 'rose' : 'neutral'}>
                      urgency: {currentSpec.urgency}
                    </Badge>
                    <Badge tone="neutral">density: {currentSpec.density}</Badge>
                  </div>
                </div>

                <div className="wm-card space-y-2 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    <Radio className="h-3.5 w-3.5 text-[#10B981]" />
                    Morph Reasoning ({currentSpec.reasons.length})
                  </div>
                  <ul className="space-y-1 text-xs text-[var(--text)]">
                    {currentSpec.reasons.map((reason, idx) => (
                      <li key={`${reason}-${idx}`} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#10B981]" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="wm-card space-y-2 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                      Widget Score Breakdown
                    </span>
                    <span className="font-mono text-[10px] text-[var(--muted)]">
                      base+int+urg+fb
                    </span>
                  </div>
                  <div className="max-h-72 overflow-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead className="sticky top-0 bg-[var(--surface)]">
                        <tr
                          className="border-b text-[10px] uppercase text-[var(--muted)]"
                          style={{ borderColor: 'var(--border)' }}
                        >
                          <th className="pb-1 font-medium">Widget</th>
                          <th className="pb-1 font-medium">Tier</th>
                          <th className="pb-1 text-right font-medium">Fb</th>
                          <th className="pb-1 text-right font-medium">Final</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.04]">
                        {currentSpec.scoreBreakdowns.map((row) => {
                          const title = getWidgetById(row.widgetId)?.title ?? row.widgetId;
                          return (
                            <tr key={row.widgetId}>
                              <td className="py-1 pr-2">
                                <div className="flex items-center gap-1">
                                  <span className="truncate font-medium text-[var(--text)]">
                                    {title}
                                  </span>
                                  {row.pinned && (
                                    <Pin
                                      className="h-2.5 w-2.5 shrink-0"
                                      style={{ color: 'var(--accent)' }}
                                    />
                                  )}
                                </div>
                              </td>
                              <td className="py-1 pr-2">
                                <Badge tone={TIER_TONE[row.tier]}>{row.tier}</Badge>
                              </td>
                              <td
                                className={`py-1 text-right font-mono tabular-nums ${
                                  row.userFeedback > 0
                                    ? 'text-[#10B981]'
                                    : row.userFeedback < 0
                                      ? 'text-rose-400'
                                      : 'text-[var(--muted)]'
                                }`}
                              >
                                {row.userFeedback >= 0 ? '+' : ''}
                                {row.userFeedback.toFixed(2)}
                              </td>
                              <td className="py-1 text-right font-mono font-semibold text-[var(--text)] tabular-nums">
                                {row.finalScore.toFixed(2)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* WHY NOT: "Why isn't X shown?" */}
                <div className="wm-card space-y-2 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                      Why isn&apos;t X shown? ({currentSpec.hidden.length} hidden)
                    </span>
                    <span className="font-mono text-[10px] text-[var(--muted)]">
                      cutoff {visibleCutoff.toFixed(2)}
                    </span>
                  </div>
                  <div className="relative flex items-center">
                    <Search className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-[var(--muted)]" />
                    <input
                      type="text"
                      value={whyNotQuery}
                      onChange={(e) => setWhyNotQuery(e.target.value)}
                      placeholder="Why isn't Revenue Trend shown?"
                      aria-label="Search hidden widgets"
                      className="w-full rounded-[6px] border bg-[var(--bg)] py-1 pl-7 pr-2 text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none"
                      style={{ borderColor: 'var(--border)' }}
                    />
                  </div>
                  {hiddenBreakdowns.length === 0 ? (
                    <p className="text-[11px] text-[var(--muted)]">
                      {currentSpec.hidden.length === 0
                        ? 'All 20 widgets are currently visible.'
                        : `No hidden widget matching "${whyNotQuery}".`}
                    </p>
                  ) : (
                    <ul className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                      {hiddenBreakdowns.map((b) => {
                        const title = getWidgetById(b.widgetId)?.title ?? b.widgetId;
                        const hides = hideCounts?.[b.widgetId]?.hide ?? 0;
                        const gap = Math.max(0.01, visibleCutoff - b.finalScore);
                        const explanation =
                          hides >= 2 || b.userFeedback <= -0.8
                            ? `${title} was hidden by user feedback (${b.userFeedback.toFixed(2)}); Pin it to restore.`
                            : `${title} scored ${b.finalScore.toFixed(2)}, needs ${(b.finalScore + gap).toFixed(2)} to appear (gap ${gap.toFixed(2)}).`;

                        return (
                          <li
                            key={b.widgetId}
                            className="rounded-[8px] border p-2 text-[11px]"
                            style={{
                              borderColor: 'var(--border)',
                              backgroundColor: 'var(--bg)',
                            }}
                          >
                            <div className="font-medium text-[var(--text)]">
                              {explanation}
                            </div>
                            <div className="mt-1 font-mono text-[10px] text-[var(--muted)] tabular-nums">
                              base {b.baseWeight.toFixed(2)} + intent +
                              {b.intentMatch.toFixed(2)} + urgency +
                              {b.urgencyBoost.toFixed(2)} + feedback{' '}
                              {b.userFeedback >= 0 ? '+' : ''}
                              {b.userFeedback.toFixed(2)} = {b.finalScore.toFixed(2)}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'diff' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    What Changed (Last Morph)
                  </span>
                  {lastDiff && (
                    <span className="font-mono text-[10px] text-[var(--muted)]">
                      {lastDiff.timestamp}
                    </span>
                  )}
                </div>

                {!lastDiff ? (
                  <div
                    className="rounded-[10px] border border-dashed p-4 text-xs text-[var(--muted)]"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    Morph into an intent or change a signal to inspect the structural
                    diff.
                  </div>
                ) : (
                  <div className="space-y-2.5 text-xs">
                    <div className="wm-card p-3">
                      <div className="text-[11px] text-[var(--muted)]">Transition</div>
                      <div className="mt-0.5 font-semibold text-[var(--text)]">
                        {lastDiff.fromLabel} → {lastDiff.toLabel}
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-1.5 font-mono text-[11px] tabular-nums">
                        <div className="rounded bg-white/[0.03] px-2 py-1 text-[#10B981]">
                          +{lastDiff.shown.length} shown
                        </div>
                        <div className="rounded bg-white/[0.03] px-2 py-1 text-rose-400">
                          -{lastDiff.hidden.length} hidden
                        </div>
                        <div
                          className="rounded bg-white/[0.03] px-2 py-1"
                          style={{ color: 'var(--accent)' }}
                        >
                          {lastDiff.moved.length} moved
                        </div>
                      </div>
                    </div>

                    <div className="wm-card space-y-1.5 p-3">
                      <div className="text-[11px] font-semibold text-[var(--text)]">
                        Density, Navigation &amp; Controls
                      </div>
                      <div className="text-[11px] text-[var(--muted)]">
                        Density:{' '}
                        <span className="font-mono text-[var(--text)]">
                          {lastDiff.densityBefore} → {lastDiff.densityAfter}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--muted)]">
                        Nav:{' '}
                        <span className="font-mono text-[var(--text)]">
                          [{lastDiff.navigationBefore.join(' › ')}] → [
                          {lastDiff.navigationAfter.join(' › ')}]
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--muted)]">
                        Controls:{' '}
                        <span className="font-mono text-[var(--text)]">
                          [{lastDiff.controlsBefore.join(', ')}] → [
                          {lastDiff.controlsAfter.join(', ')}]
                        </span>
                      </div>
                    </div>

                    {lastDiff.moved.length > 0 && (
                      <div className="wm-card space-y-1.5 p-3">
                        <div className="text-[11px] font-semibold text-[var(--text)]">
                          Moved ({lastDiff.moved.length})
                        </div>
                        <ul className="max-h-36 space-y-1 overflow-y-auto text-[11px]">
                          {lastDiff.moved.map((m) => (
                            <li
                              key={m.widgetId}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="truncate text-[var(--text)]">
                                {getWidgetById(m.widgetId)?.title ?? m.widgetId}
                              </span>
                              <span className="shrink-0 font-mono text-[10px] text-[var(--muted)]">
                                {m.oldPosition} → {m.newPosition}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {lastDiff.shown.length > 0 && (
                      <div className="wm-card space-y-1 p-3">
                        <div className="text-[11px] font-semibold text-[#10B981]">
                          Shown ({lastDiff.shown.length})
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {lastDiff.shown.map((id) => (
                            <Badge key={id} tone="emerald">
                              {getWidgetById(id)?.title ?? id}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {lastDiff.hidden.length > 0 && (
                      <div className="wm-card space-y-1 p-3">
                        <div className="text-[11px] font-semibold text-rose-400">
                          Hidden ({lastDiff.hidden.length})
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {lastDiff.hidden.map((id) => (
                            <Badge key={id} tone="rose">
                              {getWidgetById(id)?.title ?? id}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'eval' && <EvalPanelContent />}

            {activeTab === 'log' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Adaptation Log ({adaptationLog.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleResetLearning}
                    className="inline-flex items-center gap-1 rounded-[6px] border px-2 py-1 text-[11px] font-medium text-[var(--text)] hover:border-rose-500/40 hover:text-rose-400"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset learning
                  </button>
                </div>

                {adaptationLog.length === 0 ? (
                  <div
                    className="rounded-[10px] border border-dashed p-4 text-xs text-[var(--muted)]"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    No adaptation feedback logged yet. Pin, Hide, or vote on layouts to
                    watch WebMorph learn your preferences.
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {adaptationLog.map((item) => (
                      <li key={item.id} className="wm-card space-y-1 p-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone={ACTION_TONE_MAP[item.action]}>
                            {item.action.replace('_', ' ')}
                          </Badge>
                          <span className="font-mono text-[10px] text-[var(--muted)] tabular-nums">
                            {item.timestamp}
                          </span>
                        </div>
                        <p className="text-[var(--text)]">{item.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeTab === 'developer' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    LayoutSpec &amp; Signals JSON
                  </span>
                  <Badge tone="neutral">history: {history.length}</Badge>
                </div>
                <div className="flex flex-wrap gap-1.5 font-mono text-[10px] text-[var(--muted)]">
                  <span>flow({currentSpec.flow.length})</span>
                  <span>·</span>
                  <span>secondary({currentSpec.secondary.length})</span>
                  <span>·</span>
                  <span>hidden({currentSpec.hidden.length})</span>
                </div>
                <pre
                  className="overflow-auto rounded-[10px] border bg-[var(--bg)] p-3 font-mono text-[11px] leading-relaxed text-[#A5B4FC]"
                  style={{ borderColor: 'var(--border)' }}
                >
                  {JSON.stringify({ spec: currentSpec, signals }, null, 2)}
                </pre>
              </div>
            )}

            {activeTab === 'simulator' && (
              <div className="space-y-3">
                {/* 1. Incident Simulator */}
                <div className="wm-card space-y-2.5 p-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text)]">
                      <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                      Incident Simulator
                    </span>
                    <Badge tone={slaBreached ? 'rose' : incidentActive ? 'amber' : 'emerald'}>
                      {slaBreached
                        ? 'SLA Breached'
                        : incidentActive
                          ? 'Ramping'
                          : 'Healthy'}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-[var(--muted)]">
                    Raises live 5xx error rates over ~5s, crosses the 0.50% SLA, and sets
                    urgency to high automatically.
                  </p>
                  <div className="space-y-1">
                    <div className="flex justify-between font-mono text-[10px] text-[var(--muted)] tabular-nums">
                      <span>5xx Rate</span>
                      <span>{(0.08 + incidentProgress * 1.76).toFixed(2)}%</span>
                    </div>
                    <ProgressBar
                      percent={Math.round(incidentProgress * 100)}
                      tone={slaBreached ? 'indigo' : 'emerald'}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={startIncident}
                      disabled={incidentActive && !slaBreached}
                      className="flex-1 rounded-[8px] bg-[#F43F5E] px-2.5 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
                    >
                      Simulate incident
                    </button>
                    <button
                      type="button"
                      onClick={resolveIncident}
                      disabled={!incidentActive && !slaBreached}
                      className="inline-flex items-center gap-1 rounded-[8px] border border-[#10B981]/40 bg-[#10B981]/15 px-2.5 py-1.5 text-xs font-medium text-[#10B981] disabled:opacity-40"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Resolve
                    </button>
                  </div>
                </div>

                {/* 2. Device Frame Switcher */}
                <div className="wm-card space-y-2 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text)]">
                      Device Frame Switcher
                    </span>
                    <Badge tone="indigo">{deviceFrame}</Badge>
                  </div>
                  <p className="text-[11px] text-[var(--muted)]">
                    Renders the app in a framed viewport and updates the Device signal
                    without resizing your browser window.
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'phone', label: 'Phone', width: '390px', icon: Smartphone },
                        { id: 'tablet', label: 'Tablet', width: '768px', icon: Tablet },
                        { id: 'desktop', label: 'Desktop', width: 'Full', icon: Monitor },
                      ] as {
                        id: DeviceFrameMode;
                        label: string;
                        width: string;
                        icon: typeof Smartphone;
                      }[]
                    ).map((opt) => {
                      const Icon = opt.icon;
                      const active = deviceFrame === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDeviceFrame(opt.id)}
                          aria-pressed={active}
                          className="wm-accent-transition flex flex-col items-center gap-0.5 rounded-[8px] border px-2 py-2 text-xs font-medium"
                          style={
                            active
                              ? {
                                  borderColor:
                                    'color-mix(in srgb, var(--accent) 55%, transparent)',
                                  backgroundColor:
                                    'color-mix(in srgb, var(--accent) 16%, transparent)',
                                  color: 'var(--accent)',
                                }
                              : {
                                  borderColor: 'var(--border)',
                                  backgroundColor: 'var(--bg)',
                                  color: 'var(--text)',
                                }
                          }
                        >
                          <Icon className="h-4 w-4" />
                          <span>{opt.label}</span>
                          <span className="font-mono text-[9px] text-[var(--muted)]">
                            {opt.width}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Implicit Intent Telemetry */}
                <div className="wm-card space-y-2 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text)]">
                      Implicit Intent Telemetry
                    </span>
                    <button
                      type="button"
                      onClick={resetInteractions}
                      className="text-[10px] font-medium text-[var(--muted)] hover:text-[var(--text)]"
                    >
                      Reset
                    </button>
                  </div>
                  <p className="text-[11px] text-[var(--muted)]">
                    Triggers non-blocking consent chip when dwell &gt; 8s, 3+ clicks, or
                    repeated filter use occurs.
                  </p>
                  <div className="max-h-40 space-y-1 overflow-auto font-mono text-[10px]">
                    {Array.from(
                      new Set([
                        ...Object.keys(dwellMsByWidget),
                        ...Object.keys(clicksByWidget),
                        ...Object.keys(filterUsesByWidget),
                      ]),
                    ).length === 0 ? (
                      <div className="text-[var(--muted)]">
                        Hover or click widget rows to collect interaction evidence.
                      </div>
                    ) : (
                      Array.from(
                        new Set([
                          ...Object.keys(dwellMsByWidget),
                          ...Object.keys(clicksByWidget),
                          ...Object.keys(filterUsesByWidget),
                        ]),
                      ).map((id) => (
                        <div
                          key={id}
                          className="flex items-center justify-between rounded border px-2 py-1"
                          style={{
                            borderColor: 'var(--border)',
                            backgroundColor: 'var(--bg)',
                          }}
                        >
                          <span className="truncate text-[var(--text)]">{id}</span>
                          <span className="shrink-0 text-[var(--muted)] tabular-nums">
                            {Math.round((dwellMsByWidget[id] ?? 0) / 1000)}s ·{' '}
                            {clicksByWidget[id] ?? 0}c · {filterUsesByWidget[id] ?? 0}f
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
