import {
  Braces,
  Columns2,
  HelpCircle,
  History,
  Link2,
  RotateCcw,
  SlidersHorizontal,
  ThumbsDown,
  ThumbsUp,
  Zap,
} from 'lucide-react';
import { useFeedbackStore } from '../store/feedbackStore';
import { buildShareUrl, useMorphStore } from '../store/morphStore';
import { Badge } from './ui/Badge';

interface ControlsBarProps {
  signalsOpen: boolean;
  onToggleSignals: () => void;
  whyOpen: boolean;
  onToggleWhy: () => void;
  logOpen: boolean;
  onToggleLog: () => void;
  devOpen: boolean;
  onToggleDev: () => void;
}

export function ControlsBar({
  signalsOpen,
  onToggleSignals,
  whyOpen,
  onToggleWhy,
  logOpen,
  onToggleLog,
  devOpen,
  onToggleDev,
}: ControlsBarProps) {
  const currentSpec = useMorphStore((s) => s.currentSpec);
  const signals = useMorphStore((s) => s.signals);
  const lastInput = useMorphStore((s) => s.lastInput);
  const actionFeedback = useMorphStore((s) => s.actionFeedback);
  const compareMode = useMorphStore((s) => s.compareMode);
  const triggerControl = useMorphStore((s) => s.triggerControl);
  const recomputeWithFeedback = useMorphStore((s) => s.recomputeWithFeedback);
  const toggleCompareMode = useMorphStore((s) => s.toggleCompareMode);
  const addToast = useMorphStore((s) => s.addToast);

  const handleCopyShareLink = async () => {
    const shareUrl = buildShareUrl(currentSpec, lastInput, signals);
    try {
      window.history.replaceState(null, '', shareUrl);
    } catch {
      // Ignore history errors
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      addToast('Shareable layout link copied to clipboard', 'success');
    } catch {
      addToast('URL updated with current intent & signals', 'accent');
    }
  };

  const layoutVote = useFeedbackStore((s) => s.layoutVotes[currentSpec.intent]);
  const adaptationLogCount = useFeedbackStore((s) => s.adaptationLog.length);
  const voteLayout = useFeedbackStore((s) => s.voteLayout);
  const resetLearning = useFeedbackStore((s) => s.resetLearning);

  const handleVote = (vote: 'up' | 'down') => {
    voteLayout(
      currentSpec.intent,
      currentSpec.label,
      vote,
      currentSpec.flow,
      currentSpec.secondary,
    );
    recomputeWithFeedback();
    addToast(
      vote === 'up' ? 'Boosted layout weights' : 'Penalized layout weights',
      vote === 'up' ? 'success' : 'warning',
    );
  };

  const handleResetLearning = () => {
    resetLearning();
    recomputeWithFeedback();
    addToast('Learning weights reset', 'neutral');
  };

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-2 border-b bg-[var(--bg)] px-4 py-2 sm:px-6"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
          <Zap className="h-3 w-3 text-[#10B981]" />
          Controls
        </span>
        {currentSpec.controls.map((control) => (
          <button
            key={control}
            type="button"
            onClick={() => triggerControl(control)}
            className="wm-accent-transition rounded-[8px] border bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
            style={{ borderColor: 'var(--border)' }}
          >
            {control}
          </button>
        ))}

        {actionFeedback && (
          <Badge tone="emerald" className="ml-1">
            {actionFeedback}
          </Badge>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          data-tour="signals-toggle"
          onClick={onToggleSignals}
          aria-expanded={signalsOpen}
          title="Toggle 7 Context Signals panel"
          className="wm-accent-transition inline-flex items-center gap-1.5 rounded-[8px] border bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium"
          style={
            signalsOpen
              ? {
                  borderColor: 'color-mix(in srgb, var(--accent) 55%, transparent)',
                  backgroundColor: 'color-mix(in srgb, var(--accent) 14%, transparent)',
                  color: 'var(--accent)',
                }
              : { borderColor: 'var(--border)', color: 'var(--text)' }
          }
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Context Signals (7)
        </button>

        <button
          type="button"
          onClick={toggleCompareMode}
          aria-pressed={compareMode}
          className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            compareMode
              ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]'
              : 'bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border-strong)]'
          }`}
          style={!compareMode ? { borderColor: 'var(--border)' } : undefined}
        >
          <Columns2 className="h-3.5 w-3.5" />
          Before / After
        </button>

        {/* Whole-layout feedback (Thumbs Up / Thumbs Down) */}
        <div
          className="flex items-center rounded-[8px] border bg-[var(--surface)] p-0.5"
          style={{ borderColor: 'var(--border)' }}
          role="group"
          aria-label="Rate this layout"
        >
          <button
            type="button"
            onClick={() => handleVote('up')}
            aria-label="Thumbs up for this layout"
            title="Layout helpful (+0.12 flow, +0.06 secondary)"
            aria-pressed={layoutVote === 'up'}
            className={`inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-[11px] font-medium transition-colors ${
              layoutVote === 'up'
                ? 'bg-[#10B981]/20 text-[#10B981]'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <ThumbsUp className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => handleVote('down')}
            aria-label="Thumbs down for this layout"
            title="Layout unhelpful (-0.12 flow, -0.06 secondary)"
            aria-pressed={layoutVote === 'down'}
            className={`inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-[11px] font-medium transition-colors ${
              layoutVote === 'down'
                ? 'bg-rose-500/20 text-rose-400'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <ThumbsDown className="h-3 w-3" />
          </button>
        </div>

        <button
          type="button"
          data-tour="why-button"
          onClick={onToggleWhy}
          aria-expanded={whyOpen}
          title="Inspect intent confidence, reasons, and score breakdown"
          className="wm-accent-transition inline-flex items-center gap-1.5 rounded-[8px] border bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium"
          style={
            whyOpen
              ? {
                  borderColor: 'color-mix(in srgb, var(--accent) 55%, transparent)',
                  backgroundColor: 'color-mix(in srgb, var(--accent) 14%, transparent)',
                  color: 'var(--accent)',
                }
              : { borderColor: 'var(--border)', color: 'var(--text)' }
          }
        >
          <HelpCircle className="h-3.5 w-3.5" />
          Why this layout?
        </button>

        <button
          type="button"
          onClick={onToggleLog}
          aria-expanded={logOpen}
          className="wm-accent-transition inline-flex items-center gap-1.5 rounded-[8px] border bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium"
          style={
            logOpen
              ? {
                  borderColor: 'color-mix(in srgb, var(--accent) 55%, transparent)',
                  backgroundColor: 'color-mix(in srgb, var(--accent) 14%, transparent)',
                  color: 'var(--accent)',
                }
              : { borderColor: 'var(--border)', color: 'var(--text)' }
          }
        >
          <History className="h-3.5 w-3.5" />
          Adaptation Log
          {adaptationLogCount > 0 && (
            <span className="rounded bg-white/[0.08] px-1 font-mono text-[10px] tabular-nums">
              {adaptationLogCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={handleResetLearning}
          title="Clear all learned widget weights, pins, and adaptation logs"
          className="inline-flex items-center gap-1 rounded-[8px] border bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text)] transition-colors hover:border-rose-500/40 hover:text-rose-400"
          style={{ borderColor: 'var(--border)' }}
        >
          <RotateCcw className="h-3 w-3" />
          Reset learning
        </button>

        <button
          type="button"
          onClick={handleCopyShareLink}
          aria-label="Copy shareable layout link"
          title="Encode current intent & signals in URL and copy link"
          className="inline-flex items-center gap-1.5 rounded-[8px] border bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)]"
          style={{ borderColor: 'var(--border)' }}
        >
          <Link2 className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
          Copy link
        </button>

        <button
          type="button"
          onClick={onToggleDev}
          aria-expanded={devOpen}
          className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            devOpen
              ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]'
              : 'bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border-strong)]'
          }`}
          style={!devOpen ? { borderColor: 'var(--border)' } : undefined}
        >
          <Braces className="h-3.5 w-3.5" />
          Developer
        </button>
      </div>
    </div>
  );
}
