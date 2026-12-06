import { useEffect } from 'react';
import { Clock, Redo2, Undo2 } from 'lucide-react';
import { useMorphStore } from '../store/morphStore';

export function MorphTimeline() {
  const timeline = useMorphStore((s) => s.timeline);
  const timelineIndex = useMorphStore((s) => s.timelineIndex);
  const jumpToTimeline = useMorphStore((s) => s.jumpToTimeline);
  const undoMorph = useMorphStore((s) => s.undoMorph);
  const redoMorph = useMorphStore((s) => s.redoMorph);

  const canUndo = timelineIndex > 0;
  const canRedo = timelineIndex < timeline.length - 1;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redoMorph();
        } else {
          undoMorph();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undoMorph, redoMorph]);

  return (
    <div
      aria-label="Morph Timeline"
      className="border-b border-white/[0.08] bg-[#0A0A0E] px-4 py-2 sm:px-6"
    >
      <div className="mx-auto flex max-w-[1680px] items-center gap-3">
        <div className="flex shrink-0 items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-zinc-500" />
          <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-zinc-500 sm:inline">
            Timeline
          </span>
          <button
            type="button"
            onClick={undoMorph}
            disabled={!canUndo}
            aria-label="Undo morph"
            title="Undo morph (Ctrl+Z)"
            className="inline-flex items-center gap-1 rounded border border-white/[0.08] bg-[#111114] px-2 py-0.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Undo2 className="h-3 w-3" />
            <span className="hidden sm:inline">Undo</span>
          </button>
          <button
            type="button"
            onClick={redoMorph}
            disabled={!canRedo}
            aria-label="Redo morph"
            title="Redo morph (Ctrl+Shift+Z)"
            className="inline-flex items-center gap-1 rounded border border-white/[0.08] bg-[#111114] px-2 py-0.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-white/[0.18] hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Redo2 className="h-3 w-3" />
            <span className="hidden sm:inline">Redo</span>
          </button>
        </div>

        <div className="flex flex-1 items-center gap-1.5 overflow-x-auto py-0.5">
          {timeline.map((entry, idx) => {
            const active = idx === timelineIndex;
            const future = idx > timelineIndex;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => jumpToTimeline(idx)}
                title={`${entry.spec.label} (${entry.timestamp})`}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] transition-colors ${
                  active
                    ? 'border-[#6366F1]/60 bg-[#6366F1]/18 font-medium text-white'
                    : future
                      ? 'border-dashed border-white/[0.08] bg-white/[0.01] text-zinc-500 hover:text-zinc-300'
                      : 'border-white/[0.07] bg-[#111114] text-zinc-400 hover:border-white/[0.16] hover:text-zinc-200'
                }`}
              >
                <span className="font-mono text-[10px] text-zinc-500 tabular-nums">
                  {idx + 1}.
                </span>
                <span>{entry.spec.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
