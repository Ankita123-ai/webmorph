import { useEffect, useRef, useState } from 'react';
import { Check, X, Zap } from 'lucide-react';
import { useFeedbackStore } from '../store/feedbackStore';
import { useMorphStore } from '../store/morphStore';

const TRY_CHIPS = [
  { label: 'Investigate failed transactions', query: 'Investigate failed transactions' },
  { label: 'Fraud right now', query: 'Fraud right now' },
  { label: 'Executive summary', query: 'Executive summary' },
  { label: 'Process refunds', query: 'Process urgent refunds queue' },
  { label: 'Check settlement', query: 'Check ACH settlement and liquidity float' },
];

export function SubHeaderBar() {
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  const currentSpec = useMorphStore((s) => s.currentSpec);
  const timeline = useMorphStore((s) => s.timeline);
  const timelineIndex = useMorphStore((s) => s.timelineIndex);
  const accuracyAnsweredForTimelineId = useMorphStore(
    (s) => s.accuracyAnsweredForTimelineId,
  );
  const submitIntent = useMorphStore((s) => s.submitIntent);
  const triggerControl = useMorphStore((s) => s.triggerControl);
  const markAccuracyAnswered = useMorphStore((s) => s.markAccuracyAnswered);
  const recomputeWithFeedback = useMorphStore((s) => s.recomputeWithFeedback);
  const addToast = useMorphStore((s) => s.addToast);
  const recordIntentAccuracy = useFeedbackStore((s) => s.recordIntentAccuracy);

  const isMorphed = currentSpec.intent !== 'full_dashboard';
  const activeTimelineId = timeline[timelineIndex]?.id ?? null;
  const accuracyAnswered =
    activeTimelineId !== null && accuracyAnsweredForTimelineId === activeTimelineId;

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastScrollY.current;
      if (y < 40) {
        setVisible(true);
      } else if (delta > 8) {
        setVisible(false);
      } else if (delta < -6) {
        setVisible(true);
      }
      lastScrollY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleVerify = (correct: boolean) => {
    recordIntentAccuracy(
      currentSpec.intent,
      currentSpec.label,
      correct,
      currentSpec.flow,
    );
    markAccuracyAnswered();
    recomputeWithFeedback();
    addToast(
      correct
        ? 'Confirmed intent accuracy (+0.08 flow weights)'
        : 'Logged mismatch (-0.08 flow weights)',
      correct ? 'success' : 'warning',
    );
  };

  if (!visible) return null;

  return (
    <div
      className="border-b bg-[var(--bg)] transition-all duration-200"
      style={{ borderColor: 'var(--border)' }}
    >
      {/* Compact horizontal Try chips row */}
      <div className="mx-auto flex max-w-[1680px] items-center gap-1.5 overflow-x-auto px-3 py-1.5 no-scrollbar sm:px-5">
        <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
          Try:
        </span>
        {TRY_CHIPS.map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() => submitIntent(chip.query)}
            className="shrink-0 rounded-[7px] border bg-[var(--surface)] px-2 py-0.5 text-[11px] text-[var(--text)] transition-colors hover:border-[var(--accent)]"
            style={{ borderColor: 'var(--border)' }}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Slim contextual controls bar: ONLY appears when an intent is active */}
      {isMorphed && (
        <div
          className="border-t bg-[var(--surface)]/60"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="mx-auto flex max-w-[1680px] items-center justify-between gap-2 overflow-x-auto px-3 py-1 no-scrollbar sm:px-5">
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                <Zap className="h-3 w-3 text-[#10B981]" />
                Controls
              </span>
              {currentSpec.controls.map((control) => (
                <button
                  key={control}
                  type="button"
                  onClick={() => triggerControl(control)}
                  className="wm-accent-transition shrink-0 rounded-[6px] border bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                  style={{ borderColor: 'var(--border)' }}
                >
                  {control}
                </button>
              ))}
            </div>

            {!accuracyAnswered && (
              <div className="flex shrink-0 items-center gap-1.5 text-[11px]">
                <span className="text-[var(--muted)]">Did we get it right?</span>
                <button
                  type="button"
                  onClick={() => handleVerify(true)}
                  aria-label="Yes, intent and layout were right"
                  title="Confirm intent (+0.08)"
                  className="inline-flex items-center gap-0.5 rounded-[6px] border border-[#10B981]/35 bg-[#10B981]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#10B981] hover:bg-[#10B981]/20"
                >
                  <Check className="h-3 w-3" />
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => handleVerify(false)}
                  aria-label="No, intent or layout was wrong"
                  title="Report mismatch (-0.08)"
                  className="inline-flex items-center gap-0.5 rounded-[6px] border border-rose-500/35 bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-400 hover:bg-rose-500/20"
                >
                  <X className="h-3 w-3" />
                  No
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
