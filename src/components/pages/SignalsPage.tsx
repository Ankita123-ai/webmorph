import {
  Accessibility,
  AlertTriangle,
  BrainCircuit,
  Cpu,
  FlaskConical,
  Monitor,
  Smartphone,
  Sparkles,
  Tablet,
  UserCheck,
} from 'lucide-react';
import type {
  AccessibilityMode,
  DeviceType,
  UrgencyLevel,
  UserRole,
} from '../../engine/types';
import { navigate } from '../../router';
import { useFeedbackStore } from '../../store/feedbackStore';
import { useInteractionStore } from '../../store/interactionStore';
import { useMorphStore } from '../../store/morphStore';
import { useSimulationStore, type DeviceFrameMode } from '../../store/simulationStore';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';

const TASK_QUICK_OPTIONS = [
  { id: 'full_dashboard', label: 'Baseline Overview', query: '' },
  { id: 'investigate_failures', label: 'Failures', query: 'Investigate failed transactions' },
  { id: 'fraud_response', label: 'Fraud', query: 'Fraud right now' },
  { id: 'process_refunds', label: 'Refunds', query: 'Process urgent refunds queue' },
  { id: 'settlement_check', label: 'Settlement', query: 'Check ACH settlement and liquidity float' },
  { id: 'review_revenue', label: 'Revenue', query: 'Review revenue and top merchants' },
  { id: 'executive_summary', label: 'Executive', query: 'Executive summary' },
];

export function SignalsPage() {
  const currentSpec = useMorphStore((s) => s.currentSpec);
  const signals = useMorphStore((s) => s.signals);
  const inferenceSource = useMorphStore((s) => s.inferenceSource);
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const submitIntent = useMorphStore((s) => s.submitIntent);
  const setSignals = useMorphStore((s) => s.setSignals);
  const toggleA11yMode = useMorphStore((s) => s.toggleA11yMode);

  const adaptationCount = useFeedbackStore((s) => s.adaptationLog.length);
  const pinnedTotal = useFeedbackStore((s) =>
    Object.values(s.pinned).reduce(
      (sum, intentMap) => sum + Object.values(intentMap).filter(Boolean).length,
      0,
    ),
  );

  const incidentActive = useSimulationStore((s) => s.incidentActive);
  const incidentProgress = useSimulationStore((s) => s.incidentProgress);
  const slaBreached = useSimulationStore((s) => s.slaBreached);
  const deviceFrame = useSimulationStore((s) => s.deviceFrame);
  const startIncident = useSimulationStore((s) => s.startIncident);
  const resolveIncident = useSimulationStore((s) => s.resolveIncident);
  const setDeviceFrame = useSimulationStore((s) => s.setDeviceFrame);

  const clicksByWidget = useInteractionStore((s) => s.clicksByWidget);
  const totalInteractionClicks = Object.values(clicksByWidget).reduce(
    (sum, n) => sum + n,
    0,
  );

  const confidencePct = Math.round(currentSpec.confidence * 100);
  const urgencyPct =
    signals.urgency === 'high' ? 95 : signals.urgency === 'medium' ? 58 : 25;
  const devicePct =
    signals.device === 'mobile' ? 90 : signals.device === 'tablet' ? 62 : 35;
  const screenSpacePct =
    signals.screenSpace === 'constrained'
      ? 92
      : signals.screenSpace === 'medium'
        ? 60
        : 30;
  const a11yPct = a11yMode || signals.accessibility !== 'none' ? 95 : 15;
  const feedbackPct = Math.min(100, Math.max(12, adaptationCount * 14 + pinnedTotal * 20));

  return (
    <div className="space-y-6 pb-10">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {/* 1. Task Intent */}
        <article className="wm-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                Signal 01 · Task Intent
              </span>
              <Badge tone={inferenceSource === 'ai' ? 'indigo' : 'neutral'}>
                {inferenceSource === 'ai' ? 'AI' : 'Rules'} · {confidencePct}%
              </Badge>
            </div>
            <h2 className="mt-2 text-base font-semibold text-[var(--text)]">
              {currentSpec.label}
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Controls flow selection, step sequence, and widget relevance weights.
            </p>
            <div className="mt-3">
              <div className="mb-1 flex justify-between font-mono text-[10px] text-[var(--muted)]">
                <span>Impact weight</span>
                <span>{confidencePct}%</span>
              </div>
              <ProgressBar percent={confidencePct} tone="indigo" />
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="signals-intent-select"
              className="block font-mono text-[10px] uppercase text-[var(--muted)]"
            >
              Override task intent
            </label>
            <select
              id="signals-intent-select"
              value={currentSpec.intent}
              onChange={(e) => {
                const chosen = TASK_QUICK_OPTIONS.find((o) => o.id === e.target.value);
                if (chosen) {
                  submitIntent(chosen.query, { instant: true });
                  if (chosen.id !== 'full_dashboard') {
                    navigate('/app/workspace');
                  }
                }
              }}
              className="mt-1 w-full rounded-lg border bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--text)]"
              style={{ borderColor: 'var(--border)' }}
            >
              {TASK_QUICK_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </article>

        {/* 2. Role / Persona */}
        <article className="wm-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                <UserCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
                Signal 02 · Persona
              </span>
              <Badge tone="indigo">{signals.role}</Badge>
            </div>
            <h2 className="mt-2 text-base font-semibold text-[var(--text)]">
              Role-tailored flow &amp; controls
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Shapes layout density, action buttons, and widget priority per team role.
            </p>
            <div className="mt-3">
              <div className="mb-1 flex justify-between font-mono text-[10px] text-[var(--muted)]">
                <span>Layout influence</span>
                <span>78%</span>
              </div>
              <ProgressBar percent={78} tone="indigo" />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'ops-engineer', label: 'Ops' },
                { id: 'executive', label: 'Exec' },
                { id: 'support-agent', label: 'Support' },
              ] as { id: UserRole; label: string }[]
            ).map((item) => {
              const active = signals.role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSignals({ role: item.id })}
                  className="rounded-lg border py-1.5 text-xs font-medium transition-colors"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border)',
                    backgroundColor: active
                      ? 'color-mix(in srgb, var(--accent) 16%, transparent)'
                      : 'var(--bg)',
                    color: active ? 'var(--accent)' : 'var(--text)',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </article>

        {/* 3. Urgency */}
        <article className="wm-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                Signal 03 · Urgency
              </span>
              <Badge
                tone={
                  signals.urgency === 'high'
                    ? 'rose'
                    : signals.urgency === 'medium'
                      ? 'amber'
                      : 'emerald'
                }
              >
                {signals.urgency.toUpperCase()}
              </Badge>
            </div>
            <h2 className="mt-2 text-base font-semibold text-[var(--text)]">
              SLA &amp; Alert Escalation
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Boosts outage, fraud, and SLA incident widgets when urgency rises to High.
            </p>
            <div className="mt-3">
              <div className="mb-1 flex justify-between font-mono text-[10px] text-[var(--muted)]">
                <span>Priority boost</span>
                <span>{urgencyPct}%</span>
              </div>
              <ProgressBar
                percent={urgencyPct}
                tone={signals.urgency === 'high' ? 'rose' : 'amber'}
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-1.5">
            {(['low', 'medium', 'high'] as UrgencyLevel[]).map((level) => {
              const active = signals.urgency === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSignals({ urgency: level })}
                  className="rounded-lg border py-1.5 text-xs font-medium capitalize transition-colors"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border)',
                    backgroundColor: active
                      ? 'color-mix(in srgb, var(--accent) 16%, transparent)'
                      : 'var(--bg)',
                    color: active ? 'var(--accent)' : 'var(--text)',
                  }}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </article>

        {/* 4. Device Type & Viewport Frame */}
        <article className="wm-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                <Monitor className="h-3.5 w-3.5 text-[var(--intent-settlement)]" />
                Signal 04 · Device
              </span>
              <Badge tone="neutral">{signals.device}</Badge>
            </div>
            <h2 className="mt-2 text-base font-semibold text-[var(--text)]">
              Viewport &amp; Device Frame
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Switches density and column budget cleanly between phone, tablet, and desktop.
            </p>
            <div className="mt-3">
              <div className="mb-1 flex justify-between font-mono text-[10px] text-[var(--muted)]">
                <span>Compression factor</span>
                <span>{devicePct}%</span>
              </div>
              <ProgressBar percent={devicePct} tone="indigo" />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'phone', label: 'Phone', icon: Smartphone, device: 'mobile' },
                { id: 'tablet', label: 'Tablet', icon: Tablet, device: 'tablet' },
                { id: 'desktop', label: 'Desktop', icon: Monitor, device: 'desktop' },
              ] as {
                id: DeviceFrameMode;
                label: string;
                icon: typeof Monitor;
                device: DeviceType;
              }[]
            ).map((opt) => {
              const Icon = opt.icon;
              const active = deviceFrame === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setDeviceFrame(opt.id);
                    setSignals({ device: opt.device });
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border py-1.5 text-xs font-medium"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border)',
                    backgroundColor: active
                      ? 'color-mix(in srgb, var(--accent) 16%, transparent)'
                      : 'var(--bg)',
                    color: active ? 'var(--accent)' : 'var(--text)',
                  }}
                >
                  <Icon className="h-3 w-3" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </article>

        {/* 5. Accessibility & Motion */}
        <article className="wm-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                <Accessibility className="h-3.5 w-3.5 text-[#1FA67A]" />
                Signal 05 · Accessibility
              </span>
              <Badge tone={a11yMode ? 'emerald' : 'neutral'}>
                {signals.accessibility}
              </Badge>
            </div>
            <h2 className="mt-2 text-base font-semibold text-[var(--text)]">
              Contrast &amp; Reduced Motion
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Enables 18px base type, crisp high-contrast borders, or instant transitions.
            </p>
            <div className="mt-3">
              <div className="mb-1 flex justify-between font-mono text-[10px] text-[var(--muted)]">
                <span>Accessibility override</span>
                <span>{a11yPct}%</span>
              </div>
              <ProgressBar percent={a11yPct} tone="emerald" />
            </div>
          </div>

          <div className="mt-4 flex gap-1.5">
            <select
              aria-label="Accessibility mode override"
              value={signals.accessibility}
              onChange={(e) =>
                setSignals({ accessibility: e.target.value as AccessibilityMode })
              }
              className="min-w-0 flex-1 rounded-lg border bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--text)]"
              style={{ borderColor: 'var(--border)' }}
            >
              <option value="none">Standard</option>
              <option value="low-vision">Low-vision high contrast</option>
              <option value="reduced-motion">Reduced motion</option>
            </select>
            <button
              type="button"
              onClick={toggleA11yMode}
              className="rounded-lg border px-2.5 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-white/[0.06]"
              style={{ borderColor: 'var(--border)' }}
            >
              {a11yMode ? 'A11y ON' : 'A11y OFF'}
            </button>
          </div>
        </article>

        {/* 6. Screen Space Tier */}
        <article className="wm-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                <Cpu className="h-3.5 w-3.5 text-[var(--accent)]" />
                Signal 06 · Screen Space
              </span>
              <Badge tone="neutral">
                {signals.screenWidth}px · {signals.screenSpace}
              </Badge>
            </div>
            <h2 className="mt-2 text-base font-semibold text-[var(--text)]">
              Viewport Budget Tier
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Live width ({signals.screenWidth}px) trims secondary widgets on constrained screens.
            </p>
            <div className="mt-3">
              <div className="mb-1 flex justify-between font-mono text-[10px] text-[var(--muted)]">
                <span>Filtering pressure</span>
                <span>{screenSpacePct}%</span>
              </div>
              <ProgressBar percent={screenSpacePct} tone="amber" />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-lg border px-3 py-2 font-mono text-xs" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}>
            <span className="text-[var(--muted)]">Measured width</span>
            <span className="font-semibold text-[var(--text)] tabular-nums">
              {signals.screenWidth}px
            </span>
          </div>
        </article>

        {/* 7. Feedback Memory + Live Incident Lab */}
        <article className="wm-card flex flex-col justify-between p-5 md:col-span-2 xl:col-span-3">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  <BrainCircuit className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Signal 07 · Learned Feedback &amp; Incident Telemetry
                </span>
                <Badge tone={slaBreached ? 'rose' : 'emerald'}>
                  {slaBreached ? 'SLA Breached' : 'Telemetry Nominal'}
                </Badge>
              </div>
              <h2 className="mt-2 text-base font-semibold text-[var(--text)]">
                {pinnedTotal} pinned · {adaptationCount} adaptation events · {totalInteractionClicks} clicks tracked
              </h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Feedback weights persist per user account. Use the Incident Simulator to
                test real-time 5xx SLA escalation and automatic urgency shifting.
              </p>
              <div className="mt-3 max-w-md">
                <ProgressBar
                  percent={incidentActive ? Math.round(incidentProgress * 100) : feedbackPct}
                  tone={slaBreached ? 'rose' : 'emerald'}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={startIncident}
                disabled={incidentActive && slaBreached}
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: '#F0556A' }}
              >
                <FlaskConical className="h-3.5 w-3.5" />
                {incidentActive ? 'Incident active' : 'Simulate 5xx incident'}
              </button>
              <button
                type="button"
                onClick={resolveIncident}
                className="rounded-lg border px-3.5 py-2 text-xs font-medium text-[var(--text)] hover:bg-white/[0.06]"
                style={{ borderColor: 'var(--border)' }}
              >
                Resolve incident
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
