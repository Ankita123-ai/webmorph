import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Redo2, Undo2 } from 'lucide-react';
import { useMorphStore } from '../store/morphStore';

export function MorphTimeline() {
  const [collapsed, setCollapsed] = useState(false);
  const [showAllOpen, setShowAllOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const timeline = useMorphStore((s) => s.timeline);
  const timelineIndex = useMorphStore((s) => s.timelineIndex);
  const jumpToTimeline = useMorphStore((s) => s.jumpToTimeline);
  const undoMorph = useMorphStore((s) => s.undoMorph);
  const redoMorph = useMorphStore((s) => s.redoMorph);

  const canUndo = timelineIndex > 0;
  const canRedo = timelineIndex < timeline.length - 1;

  const startOffset = Math.max(0, timeline.length - 5);
  const recentFive = timeline.slice(startOffset);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        if (e.key === 'Escape') setShowAllOpen(false);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redoMorph();
        } else {
          undoMorph();
        }
      } else if (e.key === 'Escape') {
        setShowAllOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (
        showAllOpen &&
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setShowAllOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [undoMorph, redoMorph, showAllOpen]);

  if (collapsed) {
    return (
      <div className="fixed bottom-1.5 right-3 z-30">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="Expand morph timeline"
          title="Show timeline"
          className="inline-flex h-6 items-center gap-1 rounded-[6px] border px-2 text-[10px] font-medium text-[var(--text)] shadow-md"
          style={{
            borderColor: 'var(--border-strong)',
            backgroundColor: 'var(--surface)',
          }}
        >
          <Clock className="h-3 w-3 text-[var(--muted)]" />
          <span>Timeline ({timeline.length})</span>
          <ChevronUp className="h-3 w-3" />
        </button>
      </div>
    );
  }

  return (
    <div
      aria-label="Morph Timeline"
      className="fixed inset-x-0 bottom-0 z-30 h-7 border-t backdrop-blur-md"
      style={{
        borderColor: 'var(--border)',
        backgroundColor: 'color-mix(in srgb, var(--surface) 94%, transparent)',
      }}
    >
      <div className="mx-auto flex h-full max-w-[1680px] items-center justify-between gap-2 px-3 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <div className="flex shrink-0 items-center gap-1">
            <Clock className="h-3 w-3 text-[var(--muted)]" />
            <button
              type="button"
              onClick={undoMorph}
              disabled={!canUndo}
              aria-label="Undo morph"
              title="Undo morph (Ctrl+Z)"
              className="inline-flex h-5 items-center gap-0.5 rounded-[5px] border bg-[var(--bg)] px-1.5 text-[10px] font-medium text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-35"
              style={{ borderColor: 'var(--border)' }}
            >
              <Undo2 className="h-2.5 w-2.5" />
              <span className="hidden sm:inline">Undo</span>
            </button>
            <button
              type="button"
              onClick={redoMorph}
              disabled={!canRedo}
              aria-label="Redo morph"
              title="Redo morph (Ctrl+Shift+Z)"
              className="inline-flex h-5 items-center gap-0.5 rounded-[5px] border bg-[var(--bg)] px-1.5 text-[10px] font-medium text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-35"
              style={{ borderColor: 'var(--border)' }}
            >
              <Redo2 className="h-2.5 w-2.5" />
              <span className="hidden sm:inline">Redo</span>
            </button>
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto no-scrollbar">
            {recentFive.map((entry, idx) => {
              const actualIndex = startOffset + idx;
              const active = actualIndex === timelineIndex;
              const future = actualIndex > timelineIndex;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => jumpToTimeline(actualIndex)}
                  title={`${entry.spec.label} (${entry.timestamp})`}
                  className="wm-accent-transition inline-flex h-5 shrink-0 items-center gap-1 rounded-[5px] border px-1.5 text-[10px]"
                  style={
                    active
                      ? {
                          borderColor:
                            'color-mix(in srgb, var(--accent) 60%, transparent)',
                          backgroundColor:
                            'color-mix(in srgb, var(--accent) 18%, transparent)',
                          color: 'var(--text)',
                          fontWeight: 600,
                        }
                      : future
                        ? {
                            borderColor: 'var(--border)',
                            borderStyle: 'dashed',
                            color: 'var(--muted)',
                          }
                        : {
                            borderColor: 'var(--border)',
                            backgroundColor: 'var(--bg)',
                            color: 'var(--muted)',
                          }
                  }
                >
                  <span className="font-mono text-[9px] tabular-nums">
                    {actualIndex + 1}.
                  </span>
                  <span className="max-w-[110px] truncate">{entry.spec.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {timeline.length > 5 && (
            <div ref={popoverRef} className="relative">
              <button
                type="button"
                onClick={() => setShowAllOpen((prev) => !prev)}
                aria-expanded={showAllOpen}
                className="inline-flex h-5 items-center gap-1 rounded-[5px] border bg-[var(--bg)] px-1.5 font-mono text-[10px] text-[var(--text)]"
                style={{ borderColor: 'var(--border)' }}
              >
                Show all ({timeline.length})
              </button>

              {showAllOpen && (
                <div
                  className="absolute bottom-full right-0 z-50 mb-1.5 max-h-60 w-64 overflow-y-auto rounded-[10px] border p-1.5 shadow-2xl"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--surface)',
                    boxShadow: 'var(--shadow-elevated)',
                  }}
                >
                  <div className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Full Morph History
                  </div>
                  <div className="space-y-0.5">
                    {timeline.map((entry, idx) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => {
                          jumpToTimeline(idx);
                          setShowAllOpen(false);
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-[6px] px-2 py-1 text-left text-[11px] text-[var(--text)] hover:bg-white/[0.06]"
                        style={
                          idx === timelineIndex
                            ? {
                                backgroundColor:
                                  'color-mix(in srgb, var(--accent) 16%, transparent)',
                                color: 'var(--accent)',
                              }
                            : undefined
                        }
                      >
                        <span className="truncate">
                          {idx + 1}. {entry.spec.label}
                        </span>
                        <span className="shrink-0 font-mono text-[9px] text-[var(--muted)]">
                          {entry.timestamp}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Collapse morph timeline"
            title="Collapse timeline"
            className="inline-flex h-5 w-5 items-center justify-center rounded-[5px] text-[var(--muted)] hover:text-[var(--text)]"
          >
            <ChevronDown className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
