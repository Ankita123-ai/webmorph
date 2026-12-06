import { useEffect, useRef, useState } from 'react';
import { Pause, Play, SkipForward, Square } from 'lucide-react';
import { useExplainabilityStore } from '../store/explainabilityStore';
import { useMorphStore } from '../store/morphStore';

interface DemoStep {
  id: string;
  type: 'intent' | 'signal' | 'reset';
  query?: string;
  signalsPatch?: { device?: 'desktop' | 'mobile'; urgency?: 'medium' | 'high' };
  getCaption: (hiddenCount: number) => string;
  pauseMs: number;
}

const DEMO_STEPS: DemoStep[] = [
  {
    id: 'step-failures',
    type: 'intent',
    query: 'Investigate failed transactions',
    getCaption: (hidden) =>
      `Detected intent: failures, hiding ${hidden} irrelevant widgets and building a 4-step triage flow`,
    pauseMs: 3000,
  },
  {
    id: 'step-fraud',
    type: 'intent',
    query: 'Fraud right now',
    getCaption: (hidden) =>
      `Detected intent: fraud, shifting theme to warning amber & hiding ${hidden} non-risk widgets`,
    pauseMs: 3000,
  },
  {
    id: 'step-mobile',
    type: 'signal',
    signalsPatch: { device: 'mobile' },
    getCaption: () =>
      'Signal change: Device → Mobile. Density switched to compact with single-step Back/Next controls',
    pauseMs: 2800,
  },
  {
    id: 'step-urgency',
    type: 'signal',
    signalsPatch: { device: 'desktop', urgency: 'high' },
    getCaption: () =>
      'Signal change: Urgency → High. Escalating SLA & alert widgets (+0.35 ranking boost)',
    pauseMs: 2800,
  },
  {
    id: 'step-exec',
    type: 'intent',
    query: 'Executive summary',
    getCaption: (hidden) =>
      `Detected intent: executive summary, highlighting revenue & top merchants (${hidden} hidden)`,
    pauseMs: 3000,
  },
  {
    id: 'step-reset',
    type: 'reset',
    getCaption: () =>
      'Back to Full Dashboard — all 20 payments-ops widgets restored in dense masonry grid',
    pauseMs: 2600,
  },
];

interface PresenterModeProps {
  active: boolean;
  onStop: () => void;
}

export function PresenterMode({ active, onStop }: PresenterModeProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [caption, setCaption] = useState('Starting Presenter Demo...');

  const submitIntent = useMorphStore((s) => s.submitIntent);
  const setSignals = useMorphStore((s) => s.setSignals);
  const resetSpec = useMorphStore((s) => s.resetSpec);
  const setCommandInputDraft = useMorphStore((s) => s.setCommandInputDraft);
  const layoutLocked = useExplainabilityStore((s) => s.layoutLocked);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    for (const t of timersRef.current) clearTimeout(t);
    timersRef.current = [];
  };

  useEffect(() => {
    if (!active) {
      clearTimers();
      return;
    }

    if (paused || layoutLocked) {
      clearTimers();
      return;
    }

    const step = DEMO_STEPS[stepIdx];
    if (!step) {
      onStop();
      return;
    }

    const scheduleAdvance = (delayMs: number) => {
      const nextTimer = setTimeout(() => {
        if (stepIdx < DEMO_STEPS.length - 1) {
          setStepIdx((i) => i + 1);
        } else {
          setStepIdx(0);
          onStop();
        }
      }, delayMs);
      timersRef.current.push(nextTimer);
    };

    if (step.type === 'intent' && step.query) {
      const text = step.query;
      const startTimer = setTimeout(() => {
        setCaption(`Typing intent: "${text}"...`);
      }, 0);
      timersRef.current.push(startTimer);
      const charDelay = 28;
      for (let c = 1; c <= text.length; c++) {
        const t = setTimeout(() => {
          setCommandInputDraft(text.slice(0, c));
        }, c * charDelay);
        timersRef.current.push(t);
      }
      const runAt = text.length * charDelay + 120;
      const execTimer = setTimeout(() => {
        const spec = submitIntent(text, { instant: true });
        setCaption(step.getCaption(spec.hidden.length));
      }, runAt);
      timersRef.current.push(execTimer);
      scheduleAdvance(runAt + step.pauseMs);
    } else if (step.type === 'signal' && step.signalsPatch) {
      const patch = step.signalsPatch;
      const sigTimer = setTimeout(() => {
        setSignals(patch);
        setCaption(step.getCaption(0));
      }, 0);
      timersRef.current.push(sigTimer);
      scheduleAdvance(step.pauseMs);
    } else if (step.type === 'reset') {
      const resetTimer = setTimeout(() => {
        resetSpec();
        setSignals({ device: 'desktop', urgency: 'medium' });
        setCaption(step.getCaption(0));
      }, 0);
      timersRef.current.push(resetTimer);
      scheduleAdvance(step.pauseMs);
    }

    return () => clearTimers();
  }, [
    active,
    paused,
    stepIdx,
    submitIntent,
    setSignals,
    resetSpec,
    setCommandInputDraft,
    layoutLocked,
    onStop,
  ]);

  if (!active) return null;

  const handleStop = () => {
    clearTimers();
    setStepIdx(0);
    setPaused(false);
    onStop();
  };

  const handleSkip = () => {
    clearTimers();
    if (stepIdx < DEMO_STEPS.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      handleStop();
    }
  };

  return (
    <div
      role="region"
      aria-label="Presenter Mode Caption Bar"
      className="border-b px-4 py-2.5 sm:px-6"
      style={{
        borderColor: 'color-mix(in srgb, var(--accent) 45%, var(--border))',
        backgroundColor: 'color-mix(in srgb, var(--accent) 12%, var(--surface))',
      }}
    >
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="inline-flex shrink-0 items-center gap-1 rounded-[6px] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            Demo {stepIdx + 1}/{DEMO_STEPS.length}
          </span>
          <p className="truncate text-xs font-medium text-[var(--text)]">{caption}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume demo' : 'Pause demo'}
            title={paused ? 'Resume demo' : 'Pause demo'}
            className="inline-flex items-center gap-1 rounded-[8px] border bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text)]"
            style={{ borderColor: 'var(--border)' }}
          >
            {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            {paused ? 'Resume' : 'Pause'}
          </button>

          <button
            type="button"
            onClick={handleSkip}
            aria-label="Skip to next demo step"
            title="Skip step"
            className="inline-flex items-center gap-1 rounded-[8px] border bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text)]"
            style={{ borderColor: 'var(--border)' }}
          >
            <SkipForward className="h-3 w-3" />
            Skip
          </button>

          <button
            type="button"
            onClick={handleStop}
            aria-label="Stop demo"
            title="Stop Presenter Mode"
            className="inline-flex items-center gap-1 rounded-[8px] border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-medium text-rose-300"
          >
            <Square className="h-3 w-3" />
            Stop
          </button>
        </div>
      </div>
    </div>
  );
}
