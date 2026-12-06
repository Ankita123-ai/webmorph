import {
  Braces,
  Columns2,
  HelpCircle,
  History,
  RotateCcw,
  SlidersHorizontal,
  ThumbsDown,
  ThumbsUp,
  Zap,
} from 'lucide-react';
import { useFeedbackStore } from '../store/feedbackStore';
import { useMorphStore } from '../store/morphStore';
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
  const actionFeedback = useMorphStore((s) => s.actionFeedback);
  const compareMode = useMorphStore((s) => s.compareMode);
  const triggerControl = useMorphStore((s) => s.triggerControl);
  const recomputeWithFeedback = useMorphStore((s) => s.recomputeWithFeedback);
  const toggleCompareMode = useMorphStore((s) => s.toggleCompareMode);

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
  };

  const handleResetLearning = () => {
    resetLearning();
    recomputeWithFeedback();
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0C0C0F] px-4 py-2 sm:px-6">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
          <Zap className="h-3 w-3 text-[#10B981]" />
          Controls
        </span>
        {currentSpec.controls.map((control) => (
          <button
            key={control}
            type="button"
            onClick={() => triggerControl(control)}
            className="rounded-md border border-white/[0.09] bg-[#141418] px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition-colors hover:border-[#6366F1]/50 hover:bg-[#6366F1]/12 hover:text-white"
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
          onClick={onToggleSignals}
          aria-expanded={signalsOpen}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            signalsOpen
              ? 'border-[#6366F1]/50 bg-[#6366F1]/15 text-[#A5B4FC]'
              : 'border-white/[0.08] bg-[#111114] text-zinc-300 hover:border-white/[0.16]'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Context Signals (7)
        </button>

        <button
          type="button"
          onClick={toggleCompareMode}
          aria-pressed={compareMode}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            compareMode
              ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#6EE7B7]'
              : 'border-white/[0.08] bg-[#111114] text-zinc-300 hover:border-white/[0.16]'
          }`}
        >
          <Columns2 className="h-3.5 w-3.5" />
          Before / After
        </button>

        {/* Whole-layout feedback (Thumbs Up / Thumbs Down) */}
        <div
          className="flex items-center rounded-md border border-white/[0.08] bg-[#111114] p-0.5"
          role="group"
          aria-label="Rate this layout"
        >
          <button
            type="button"
            onClick={() => handleVote('up')}
            title="Layout helpful (+0.12 flow, +0.06 secondary)"
            aria-pressed={layoutVote === 'up'}
            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
              layoutVote === 'up'
                ? 'bg-[#10B981]/20 text-[#6EE7B7]'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <ThumbsUp className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => handleVote('down')}
            title="Layout unhelpful (-0.12 flow, -0.06 secondary)"
            aria-pressed={layoutVote === 'down'}
            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
              layoutVote === 'down'
                ? 'bg-rose-500/20 text-rose-300'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <ThumbsDown className="h-3 w-3" />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleWhy}
          aria-expanded={whyOpen}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            whyOpen
              ? 'border-[#6366F1]/50 bg-[#6366F1]/15 text-[#A5B4FC]'
              : 'border-white/[0.08] bg-[#111114] text-zinc-300 hover:border-white/[0.16]'
          }`}
        >
          <HelpCircle className="h-3.5 w-3.5" />
          Why this layout?
        </button>

        <button
          type="button"
          onClick={onToggleLog}
          aria-expanded={logOpen}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            logOpen
              ? 'border-[#6366F1]/50 bg-[#6366F1]/15 text-[#A5B4FC]'
              : 'border-white/[0.08] bg-[#111114] text-zinc-300 hover:border-white/[0.16]'
          }`}
        >
          <History className="h-3.5 w-3.5" />
          Adaptation Log
          {adaptationLogCount > 0 && (
            <span className="rounded bg-white/[0.08] px-1 font-mono text-[10px] text-zinc-200 tabular-nums">
              {adaptationLogCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={handleResetLearning}
          title="Clear all learned widget weights, pins, and adaptation logs"
          className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#111114] px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:border-rose-500/40 hover:text-rose-200"
        >
          <RotateCcw className="h-3 w-3" />
          Reset learning
        </button>

        <button
          type="button"
          onClick={onToggleDev}
          aria-expanded={devOpen}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            devOpen
              ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#6EE7B7]'
              : 'border-white/[0.08] bg-[#111114] text-zinc-300 hover:border-white/[0.16]'
          }`}
        >
          <Braces className="h-3.5 w-3.5" />
          Developer
        </button>
      </div>
    </div>
  );
}
