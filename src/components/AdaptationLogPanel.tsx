import { AnimatePresence, motion } from 'framer-motion';
import { ChevronUp, History, RotateCcw } from 'lucide-react';
import { useFeedbackStore } from '../store/feedbackStore';
import { useMorphStore } from '../store/morphStore';
import { Badge } from './ui/Badge';

interface AdaptationLogPanelProps {
  open: boolean;
  onClose: () => void;
}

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

export function AdaptationLogPanel({ open, onClose }: AdaptationLogPanelProps) {
  const adaptationLog = useFeedbackStore((s) => s.adaptationLog);
  const resetLearning = useFeedbackStore((s) => s.resetLearning);
  const recomputeWithFeedback = useMorphStore((s) => s.recomputeWithFeedback);
  const reducedMotion = useMorphStore(
    (s) => s.signals.accessibility === 'reduced-motion',
  );

  const handleReset = () => {
    resetLearning();
    recomputeWithFeedback();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          aria-label="Adaptation Log"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.22 }}
          className="overflow-hidden border-b border-white/[0.08] bg-[#0D0D11]"
        >
          <div className="mx-auto max-w-[1680px] px-4 py-4 sm:px-6">
            <div className="rounded-xl border border-white/[0.08] bg-[#111114] p-3">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <History className="h-3.5 w-3.5 text-[#6366F1]" />
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                    Adaptation Log
                  </span>
                  <Badge tone="neutral">{adaptationLog.length} events</Badge>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 rounded border border-white/[0.08] bg-[#09090B] px-2 py-1 text-[11px] text-zinc-300 transition-colors hover:border-rose-500/40 hover:text-rose-200"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset learning
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Collapse Adaptation Log"
                    className="rounded p-0.5 text-zinc-500 hover:text-zinc-200"
                    title="Collapse Adaptation Log"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {adaptationLog.length === 0 ? (
                <p className="rounded-lg border border-dashed border-white/[0.06] bg-[#09090B]/60 px-3 py-3 text-xs text-zinc-500">
                  No feedback recorded yet. Use Pin, Hide, Not useful, or the layout
                  thumbs up/down controls to teach WebMorph your preferences.
                </p>
              ) : (
                <ul className="max-h-52 space-y-1.5 overflow-auto pr-1">
                  {adaptationLog.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.05] bg-[#09090B]/60 px-2.5 py-2 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <Badge tone={ACTION_TONE_MAP[item.action]}>
                          {item.action.replace('_', ' ')}
                        </Badge>
                        <span className="text-zinc-200">{item.message}</span>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-zinc-500 tabular-nums">
                        {item.timestamp}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
