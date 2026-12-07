import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  EyeOff,
  HelpCircle,
  Minimize2,
  PanelRightClose,
  PanelRightOpen,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import { INTENT_DEFINITIONS } from '../engine/intents';
import { navigate } from '../router';
import { getWidgetById } from '../registry/widgetRegistry';
import { useFeedbackStore } from '../store/feedbackStore';
import { useMorphStore } from '../store/morphStore';
import { useOpsActionStore } from '../store/opsActionStore';
import { NextIntentBar } from './NextIntentBar';
import { Badge } from './ui/Badge';
import { WidgetShell } from './ui/WidgetShell';

const STEP_VARIANTS = {
  enter: ({ dir, reduced }: { dir: number; reduced: boolean }) => ({
    x: reduced ? 0 : dir >= 0 ? 52 : -52,
    opacity: reduced ? 1 : 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: ({ dir, reduced }: { dir: number; reduced: boolean }) => ({
    x: reduced ? 0 : dir >= 0 ? -52 : 52,
    opacity: reduced ? 1 : 0,
  }),
};

interface WorkspacePageProps {
  focusMode: boolean;
  onExitFocusMode: () => void;
}

export function WorkspacePage({ focusMode, onExitFocusMode }: WorkspacePageProps) {
  const currentSpec = useMorphStore((s) => s.currentSpec);
  const signals = useMorphStore((s) => s.signals);
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const activeStepIndex = useMorphStore((s) => s.activeStepIndex);
  const timeline = useMorphStore((s) => s.timeline);
  const timelineIndex = useMorphStore((s) => s.timelineIndex);
  const accuracyAnsweredForTimelineId = useMorphStore(
    (s) => s.accuracyAnsweredForTimelineId,
  );
  const setActiveStepIndex = useMorphStore((s) => s.setActiveStepIndex);
  const submitIntent = useMorphStore((s) => s.submitIntent);
  const executeControlAction = useOpsActionStore((s) => s.executeControlAction);
  const resetSpec = useMorphStore((s) => s.resetSpec);
  const markAccuracyAnswered = useMorphStore((s) => s.markAccuracyAnswered);
  const recomputeWithFeedback = useMorphStore((s) => s.recomputeWithFeedback);
  const addToast = useMorphStore((s) => s.addToast);
  const recordIntentAccuracy = useFeedbackStore((s) => s.recordIntentAccuracy);

  const [direction, setDirection] = useState(1);
  const [contextOpen, setContextOpen] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const reducedMotion = a11yMode || signals.accessibility === 'reduced-motion';
  const isMorphed = currentSpec.intent !== 'full_dashboard';

  const flowEntries = currentSpec.flow
    .map((id) => getWidgetById(id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  const secondaryEntries = currentSpec.secondary
    .map((id) => getWidgetById(id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  const totalSteps = flowEntries.length;
  const safeStepIndex =
    totalSteps > 0 ? Math.min(Math.max(activeStepIndex, 0), totalSteps - 1) : 0;
  const activeEntry = flowEntries[safeStepIndex];
  const progressPct =
    totalSteps > 0 ? Math.round(((safeStepIndex + 1) / totalSteps) * 100) : 0;

  const goToStep = (nextIdx: number) => {
    if (totalSteps === 0) return;
    const clamped = Math.min(Math.max(nextIdx, 0), totalSteps - 1);
    if (clamped === safeStepIndex) return;
    setDirection(clamped > safeStepIndex ? 1 : -1);
    setActiveStepIndex(clamped);
  };

  // Left/Right keyboard arrows navigate workflow steps
  useEffect(() => {
    if (!isMorphed || totalSteps <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (safeStepIndex < totalSteps - 1) {
          setDirection(1);
          setActiveStepIndex(safeStepIndex + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (safeStepIndex > 0) {
          setDirection(-1);
          setActiveStepIndex(safeStepIndex - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMorphed, totalSteps, safeStepIndex, setActiveStepIndex]);

  const currentTimelineEntry = timeline[timelineIndex];
  const showAccuracyPrompt =
    !focusMode &&
    isMorphed &&
    currentTimelineEntry &&
    accuracyAnsweredForTimelineId !== currentTimelineEntry.id;

  const handleAccuracyVote = (correct: boolean) => {
    recordIntentAccuracy(
      currentSpec.intent,
      currentSpec.label,
      correct,
      currentSpec.flow,
    );
    markAccuracyAnswered();
    if (!correct) {
      recomputeWithFeedback();
    }
    addToast(
      correct
        ? `Confirmed '${currentSpec.label}' matched your intent`
        : 'Recorded feedback to improve future intent matching',
      correct ? 'success' : 'neutral',
    );
  };

  if (!isMorphed || !activeEntry) {
    return (
      <div className="wm-card mx-auto max-w-3xl p-8 text-center">
        <span
          className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--accent) 16%, transparent)',
            color: 'var(--accent)',
          }}
        >
          <Sparkles className="h-5 w-5" />
        </span>
        <h2 className="mt-4 text-xl font-bold text-[var(--text)]">
          No active morphed workflow yet
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Choose a task below or type a goal in the command bar above to enter the
          step-by-step workspace.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {INTENT_DEFINITIONS.map((def) => (
            <button
              key={def.intent}
              type="button"
              onClick={() => submitIntent(def.keywords[0] ?? def.label)}
              className="rounded-full border px-3.5 py-1.5 text-xs font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:bg-white/[0.06]"
              style={{ borderColor: 'var(--border)' }}
            >
              {def.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => navigate('/app/overview')}
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
        >
          Return to Overview sliders
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  // Strictly limit controls bar to at most 3 contextual action buttons
  const controls = currentSpec.controls.slice(0, 3);
  const stepLabel =
    currentSpec.navigation[safeStepIndex] ?? activeEntry.title;

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div className="wm-accent-transition space-y-5 pb-10">
        {focusMode && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge tone="indigo">{currentSpec.label}</Badge>
              <span className="font-mono text-xs text-[var(--muted)] tabular-nums">
                Step {safeStepIndex + 1} of {totalSteps} · {stepLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={onExitFocusMode}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-white/[0.06]"
              style={{ borderColor: 'var(--border)' }}
            >
              <Minimize2 className="h-3.5 w-3.5" />
              Exit Focus (F)
            </button>
          </div>
        )}

        {/* Sticky Step Bar (1 to 4) with progress */}
        {!focusMode && (
          <div
            className="wm-accent-transition sticky top-14 z-20 -mx-1 rounded-[14px] border px-3 py-3 backdrop-blur-md sm:px-4"
            style={{
              borderColor: 'color-mix(in srgb, var(--accent) 32%, var(--border))',
              backgroundColor: 'color-mix(in srgb, var(--surface) 92%, transparent)',
              boxShadow: 'var(--card-top-tint), var(--shadow-card)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {flowEntries.map((entry, idx) => {
                  const navLabel = currentSpec.navigation[idx] ?? entry.title;
                  const active = idx === safeStepIndex;
                  const completed = idx < safeStepIndex;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => goToStep(idx)}
                      className="wm-accent-transition inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
                      style={
                        active
                          ? {
                              borderColor: 'var(--accent)',
                              backgroundColor:
                                'color-mix(in srgb, var(--accent) 16%, transparent)',
                              color: 'var(--text)',
                            }
                          : completed
                            ? {
                                borderColor: 'rgba(31, 166, 122, 0.35)',
                                backgroundColor: 'rgba(31, 166, 122, 0.08)',
                                color: 'var(--text)',
                              }
                            : {
                                borderColor: 'var(--border)',
                                color: 'var(--muted)',
                              }
                      }
                    >
                      <span
                        className="flex h-4 w-4 items-center justify-center rounded-full font-mono text-[10px] font-bold"
                        style={
                          active
                            ? { backgroundColor: 'var(--accent)', color: '#FFFFFF' }
                            : completed
                              ? { backgroundColor: '#1FA67A', color: '#FFFFFF' }
                              : {
                                  backgroundColor: 'rgba(139, 147, 167, 0.16)',
                                  color: 'var(--muted)',
                                }
                        }
                      >
                        {completed ? <Check className="h-2.5 w-2.5" /> : idx + 1}
                      </span>
                      <span>{navLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--muted)] tabular-nums">
                <span>
                  Step {safeStepIndex + 1} of {totalSteps}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    resetSpec();
                    navigate('/app/overview');
                  }}
                  className="rounded-md border px-2 py-1 text-[11px] text-[var(--muted)] hover:text-[var(--text)]"
                  style={{ borderColor: 'var(--border)' }}
                >
                  Overview
                </button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: 'var(--accent)',
                }}
              />
            </div>

            {/* 3 Contextual Controls + Hidden summary + Context toggle */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5" style={{ borderColor: 'var(--border)' }}>
              <div className="flex flex-wrap items-center gap-2">
                {controls.map((ctrl, idx) => (
                  <button
                    key={ctrl}
                    type="button"
                    onClick={() => executeControlAction(ctrl)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      idx === 0
                        ? 'text-white hover:opacity-90'
                        : 'border text-[var(--text)] hover:bg-white/[0.06]'
                    }`}
                    style={
                      idx === 0
                        ? { backgroundColor: 'var(--accent)' }
                        : { borderColor: 'var(--border)' }
                    }
                  >
                    {ctrl}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {currentSpec.hidden.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setWhyOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium text-[var(--muted)] transition-colors hover:text-[var(--text)]"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>{currentSpec.hidden.length} hidden. Why?</span>
                  </button>
                )}

                {secondaryEntries.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setContextOpen((prev) => !prev)}
                    aria-expanded={contextOpen}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium text-[var(--text)] transition-colors hover:bg-white/[0.06]"
                    style={{
                      borderColor: contextOpen ? 'var(--accent)' : 'var(--border)',
                      color: contextOpen ? 'var(--accent)' : 'var(--text)',
                    }}
                  >
                    {contextOpen ? (
                      <PanelRightClose className="h-3.5 w-3.5" />
                    ) : (
                      <PanelRightOpen className="h-3.5 w-3.5" />
                    )}
                    <span>Context ({secondaryEntries.length})</span>
                  </button>
                )}
              </div>
            </div>

            {/* Inline "Why?" Explanation Popover Sheet */}
            {whyOpen && (
              <div
                className="mt-3 rounded-xl border p-3.5"
                style={{
                  borderColor: 'color-mix(in srgb, var(--accent) 35%, var(--border))',
                  backgroundColor: 'var(--bg)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                      <HelpCircle className="h-3.5 w-3.5" />
                      Why {currentSpec.hidden.length} widgets are hidden
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-[var(--text)]">
                      {currentSpec.reasons.map((reason) => (
                        <li key={reason}>• {reason}</li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => setWhyOpen(false)}
                    aria-label="Close explanation"
                    className="rounded p-1 text-[var(--muted)] hover:text-[var(--text)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setWhyOpen(false);
                      navigate('/app/insights');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                  >
                    Open full Insights breakdown
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Main Step Carousel + Collapsible Context Rail */}
        <div
          className={`flex flex-col gap-5 ${
            contextOpen && !focusMode && secondaryEntries.length > 0
              ? 'xl:flex-row xl:items-start'
              : ''
          }`}
        >
          {/* Step Carousel */}
          <div
            className="min-w-0 flex-1"
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = touchStartXRef.current;
              touchStartXRef.current = null;
              if (startX === null) return;
              const endX = e.changedTouches[0]?.clientX ?? startX;
              const delta = endX - startX;
              if (delta < -48 && safeStepIndex < totalSteps - 1) {
                goToStep(safeStepIndex + 1);
              } else if (delta > 48 && safeStepIndex > 0) {
                goToStep(safeStepIndex - 1);
              }
            }}
          >
            <AnimatePresence mode="wait" custom={{ dir: direction, reduced: reducedMotion }}>
              <motion.div
                key={activeEntry.id}
                custom={{ dir: direction, reduced: reducedMotion }}
                variants={STEP_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                }
              >
                <WidgetShell
                  entry={activeEntry}
                  size="expanded"
                  stepBadge={`Step ${safeStepIndex + 1} · ${stepLabel}`}
                  highlighted
                />
              </motion.div>
            </AnimatePresence>

            {/* Carousel Footer Navigation: Back, Step X of Y, Next */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => goToStep(safeStepIndex - 1)}
                disabled={safeStepIndex === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold text-[var(--text)] transition-colors hover:bg-white/[0.06] disabled:opacity-35"
                style={{ borderColor: 'var(--border)' }}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>

              <div className="flex items-center gap-2 font-mono text-xs text-[var(--muted)] tabular-nums">
                <span>
                  Step {safeStepIndex + 1} of {totalSteps}
                </span>
                <span className="hidden text-[10px] opacity-75 sm:inline">
                  · ← / → keys or swipe
                </span>
              </div>

              <button
                type="button"
                onClick={() => goToStep(safeStepIndex + 1)}
                disabled={safeStepIndex >= totalSteps - 1}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-35"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Next
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Collapsible Context Rail (Closed by default) */}
          {contextOpen && !focusMode && secondaryEntries.length > 0 && (
            <aside
              aria-label="Context supporting widgets"
              className="w-full shrink-0 space-y-3 rounded-[14px] border p-3.5 xl:w-88"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--surface)',
              }}
            >
              <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: 'var(--border)' }}>
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Context Rail
                  </p>
                  <p className="text-xs font-medium text-[var(--text)]">
                    Supporting metrics
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setContextOpen(false)}
                  aria-label="Close context rail"
                  className="rounded p-1 text-[var(--muted)] hover:text-[var(--text)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-3">
                {secondaryEntries.map((entry) => (
                  <WidgetShell key={entry.id} entry={entry} size="compact" />
                ))}
              </div>
            </aside>
          )}
        </div>

        {/* Confidence prompt + Suggested next steps */}
        {showAccuracyPrompt && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border px-4 py-2.5 text-xs"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--surface)',
            }}
          >
            <span className="text-[var(--muted)]">
              Detected{' '}
              <strong className="font-semibold text-[var(--text)]">
                {currentSpec.label}
              </strong>{' '}
              ({Math.round(currentSpec.confidence * 100)}% confidence). Did we get it right?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleAccuracyVote(true)}
                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium text-[#1FA67A] hover:bg-emerald-500/10"
                style={{ borderColor: 'rgba(31, 166, 122, 0.35)' }}
              >
                <ThumbsUp className="h-3 w-3" />
                Yes
              </button>
              <button
                type="button"
                onClick={() => handleAccuracyVote(false)}
                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
                style={{ borderColor: 'rgba(240, 85, 106, 0.35)' }}
              >
                <ThumbsDown className="h-3 w-3" />
                No
              </button>
            </div>
          </div>
        )}

        {!focusMode && <NextIntentBar />}
      </div>
    </MotionConfig>
  );
}
