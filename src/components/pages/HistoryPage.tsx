import { ArrowRight, History, Redo2, RotateCcw, Undo2 } from 'lucide-react';
import { navigate } from '../../router';
import { useFeedbackStore } from '../../store/feedbackStore';
import { useMorphStore } from '../../store/morphStore';
import { Badge } from '../ui/Badge';

export function HistoryPage() {
  const timeline = useMorphStore((s) => s.timeline);
  const timelineIndex = useMorphStore((s) => s.timelineIndex);
  const jumpToTimeline = useMorphStore((s) => s.jumpToTimeline);
  const undoMorph = useMorphStore((s) => s.undoMorph);
  const redoMorph = useMorphStore((s) => s.redoMorph);
  const recomputeWithFeedback = useMorphStore((s) => s.recomputeWithFeedback);
  const addToast = useMorphStore((s) => s.addToast);

  const adaptationLog = useFeedbackStore((s) => s.adaptationLog);
  const resetLearning = useFeedbackStore((s) => s.resetLearning);

  const canUndo = timelineIndex > 0;
  const canRedo = timelineIndex < timeline.length - 1;

  return (
    <div className="grid grid-cols-1 gap-6 pb-10 lg:grid-cols-12">
      {/* Morph Timeline */}
      <section className="wm-card p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-sm font-semibold text-[var(--text)]">
              Morph Timeline ({timeline.length})
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={undoMorph}
              disabled={!canUndo}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:bg-white/[0.06] disabled:opacity-35"
              style={{ borderColor: 'var(--border)' }}
            >
              <Undo2 className="h-3.5 w-3.5" />
              Undo
            </button>
            <button
              type="button"
              onClick={redoMorph}
              disabled={!canRedo}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:bg-white/[0.06] disabled:opacity-35"
              style={{ borderColor: 'var(--border)' }}
            >
              <Redo2 className="h-3.5 w-3.5" />
              Redo
            </button>
          </div>
        </div>

        <ol className="mt-4 space-y-2.5">
          {timeline.map((entry, idx) => {
            const active = idx === timelineIndex;
            return (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors"
                style={{
                  borderColor: active ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: active
                    ? 'color-mix(in srgb, var(--accent) 10%, var(--bg))'
                    : 'var(--bg)',
                }}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] text-[var(--muted)]">
                      {entry.timestamp}
                    </span>
                    <Badge tone={active ? 'indigo' : 'neutral'}>
                      {entry.spec.label}
                    </Badge>
                    <span className="font-mono text-[10px] text-[var(--muted)]">
                      {Math.round(entry.spec.confidence * 100)}%
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-[var(--text)]">
                    {entry.query ? `"${entry.query}"` : 'Baseline full dashboard'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    jumpToTimeline(idx);
                    navigate(
                      entry.spec.intent === 'full_dashboard'
                        ? '/app/overview'
                        : '/app/workspace',
                    );
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:bg-white/[0.06]"
                  style={{ borderColor: 'var(--border)' }}
                >
                  {active ? 'Active' : 'Restore'}
                  <ArrowRight className="h-3 w-3" />
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Adaptation Log */}
      <section className="wm-card p-5 lg:col-span-5">
        <div className="flex items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border)' }}>
          <h2 className="text-sm font-semibold text-[var(--text)]">
            Adaptation Log ({adaptationLog.length})
          </h2>
          {adaptationLog.length > 0 && (
            <button
              type="button"
              onClick={() => {
                resetLearning();
                recomputeWithFeedback();
                addToast('Adaptation log & weights cleared', 'neutral');
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-rose-400 hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>

        {adaptationLog.length === 0 ? (
          <p className="mt-4 text-xs text-[var(--muted)]">
            No learning events yet. Pin, hide, or vote on widgets in the workspace to
            teach WebMorph your layout preferences.
          </p>
        ) : (
          <ul className="mt-4 max-h-[480px] space-y-2.5 overflow-y-auto pr-1">
            {adaptationLog.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border p-3 text-xs"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="indigo">{item.action}</Badge>
                  <span className="font-mono text-[10px] text-[var(--muted)]">
                    {item.timestamp}
                  </span>
                </div>
                <p className="mt-1.5 leading-relaxed text-[var(--text)]">
                  {item.message}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
