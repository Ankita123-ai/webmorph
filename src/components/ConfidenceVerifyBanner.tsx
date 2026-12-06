import { Check, X } from 'lucide-react';
import { useFeedbackStore } from '../store/feedbackStore';
import { useMorphStore } from '../store/morphStore';

export function ConfidenceVerifyBanner() {
  const currentSpec = useMorphStore((s) => s.currentSpec);
  const timeline = useMorphStore((s) => s.timeline);
  const timelineIndex = useMorphStore((s) => s.timelineIndex);
  const accuracyAnsweredForTimelineId = useMorphStore(
    (s) => s.accuracyAnsweredForTimelineId,
  );
  const markAccuracyAnswered = useMorphStore((s) => s.markAccuracyAnswered);
  const recomputeWithFeedback = useMorphStore((s) => s.recomputeWithFeedback);
  const addToast = useMorphStore((s) => s.addToast);

  const recordIntentAccuracy = useFeedbackStore((s) => s.recordIntentAccuracy);

  if (currentSpec.intent === 'full_dashboard') return null;

  const activeTimelineId = timeline[timelineIndex]?.id ?? null;
  const answered =
    activeTimelineId !== null && accuracyAnsweredForTimelineId === activeTimelineId;
  const confidencePct = Math.round(currentSpec.confidence * 100);

  const handleAnswer = (correct: boolean) => {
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

  return (
    <div
      className="border-b bg-[var(--bg)] px-4 py-1.5 sm:px-6"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2.5">
          <span className="text-[var(--muted)]">Intent confidence:</span>
          <div className="flex items-center gap-2">
            <div
              className="h-1.5 w-24 overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--border)' }}
            >
              <div
                className="wm-accent-transition h-full rounded-full"
                style={{
                  width: `${confidencePct}%`,
                  backgroundColor: 'var(--accent)',
                }}
              />
            </div>
            <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
              {confidencePct}%
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {answered ? (
            <span className="font-mono text-[11px] text-[#10B981]">
              Feedback recorded in Adaptation Log
            </span>
          ) : (
            <>
              <span className="text-[var(--muted)]">Did we get it right?</span>
              <button
                type="button"
                onClick={() => handleAnswer(true)}
                aria-label="Yes, intent and layout were right"
                title="Confirm intent matched (+0.08)"
                className="inline-flex items-center gap-1 rounded-[6px] border border-[#10B981]/35 bg-[#10B981]/10 px-2 py-0.5 text-[11px] font-medium text-[#10B981] transition-colors hover:bg-[#10B981]/20"
              >
                <Check className="h-3 w-3" />
                Yes
              </button>
              <button
                type="button"
                onClick={() => handleAnswer(false)}
                aria-label="No, intent or layout was wrong"
                title="Report mismatch (-0.08)"
                className="inline-flex items-center gap-1 rounded-[6px] border border-rose-500/35 bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-400 transition-colors hover:bg-rose-500/20"
              >
                <X className="h-3 w-3" />
                No
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
