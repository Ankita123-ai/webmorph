import { useEffect, useRef } from 'react';
import { EyeOff, Maximize2, Minimize2, MinusCircle, Pin, Square } from 'lucide-react';
import { useFeedbackStore } from '../../store/feedbackStore';
import { useExplainabilityStore } from '../../store/explainabilityStore';
import { useInteractionStore } from '../../store/interactionStore';
import { useMorphStore } from '../../store/morphStore';
import type { WidgetRegistryEntry, WidgetSize } from '../../types/widget';

interface WidgetShellProps {
  entry: WidgetRegistryEntry;
  size: WidgetSize;
  onSizeChange?: (id: string, nextSize: WidgetSize) => void;
  stepBadge?: string;
  highlighted?: boolean;
  className?: string;
}

const SIZE_ICON_MAP: Record<WidgetSize, { icon: typeof Minimize2; label: string }> = {
  compact: { icon: Minimize2, label: 'Compact' },
  standard: { icon: Square, label: 'Standard' },
  expanded: { icon: Maximize2, label: 'Expanded' },
};

export function WidgetShell({
  entry,
  size,
  onSizeChange,
  stepBadge,
  highlighted = false,
  className = '',
}: WidgetShellProps) {
  const WidgetComponent = entry.component;

  const currentIntent = useMorphStore((s) => s.currentSpec.intent);
  const currentLabel = useMorphStore((s) => s.currentSpec.label);
  const recomputeWithFeedback = useMorphStore((s) => s.recomputeWithFeedback);
  const addToast = useMorphStore((s) => s.addToast);

  const isPinned = useFeedbackStore(
    (s) => Boolean(s.pinned[currentIntent]?.[entry.id]),
  );
  const pinWidget = useFeedbackStore((s) => s.pinWidget);
  const hideWidget = useFeedbackStore((s) => s.hideWidget);
  const markNotUseful = useFeedbackStore((s) => s.markNotUseful);
  const addDwell = useInteractionStore((s) => s.addDwell);
  const recordWidgetClick = useInteractionStore((s) => s.recordWidgetClick);
  const diffHighlighted = useExplainabilityStore((s) =>
    s.highlightedWidgetIds.includes(entry.id),
  );

  const dwellTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (dwellTimerRef.current) clearInterval(dwellTimerRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (dwellTimerRef.current) clearInterval(dwellTimerRef.current);
    dwellTimerRef.current = setInterval(() => {
      addDwell(entry.id, 2000);
    }, 2000);
  };

  const handleMouseLeave = () => {
    if (dwellTimerRef.current) {
      clearInterval(dwellTimerRef.current);
      dwellTimerRef.current = null;
    }
  };

  const handlePin = (e: React.MouseEvent) => {
    e.stopPropagation();
    pinWidget(currentIntent, currentLabel, entry.id);
    recomputeWithFeedback();
    addToast(
      isPinned ? `Unpinned ${entry.title}` : `Pinned ${entry.title} to flow`,
      isPinned ? 'neutral' : 'accent',
    );
  };

  const handleHide = (e: React.MouseEvent) => {
    e.stopPropagation();
    hideWidget(currentIntent, currentLabel, entry.id);
    recomputeWithFeedback();
    addToast(`Hidden ${entry.title} for '${currentLabel}'`, 'warning');
  };

  const handleNotUseful = (e: React.MouseEvent) => {
    e.stopPropagation();
    markNotUseful(currentIntent, currentLabel, entry.id);
    recomputeWithFeedback();
    addToast(`Marked ${entry.title} not useful`, 'neutral');
  };

  return (
    <article
      data-widget-id={entry.id}
      data-widget-size={size}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`wm-card group flex min-w-0 flex-col justify-between overflow-hidden p-3 ${className}`}
      style={
        diffHighlighted
          ? {
              borderColor: 'var(--accent)',
              boxShadow:
                '0 0 0 2px color-mix(in srgb, var(--accent) 55%, transparent), var(--shadow-card)',
            }
          : highlighted
            ? {
                borderColor: 'color-mix(in srgb, var(--accent) 65%, transparent)',
                boxShadow:
                  '0 0 0 1px color-mix(in srgb, var(--accent) 30%, transparent), var(--shadow-card)',
              }
            : isPinned
              ? {
                  borderColor: 'color-mix(in srgb, var(--accent) 45%, transparent)',
                }
              : undefined
      }
    >
      <header className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          {stepBadge && (
            <div
              className="wm-accent-transition mb-1.5 inline-flex items-center gap-1 rounded-[6px] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--accent) 16%, transparent)',
                color: 'var(--accent)',
              }}
            >
              {stepBadge}
            </div>
          )}
          <div className="flex items-center gap-2">
            <h2 className="truncate text-[13px] font-semibold tracking-tight text-[var(--text)]">
              {entry.title}
            </h2>
            <span
              className="hidden rounded-[6px] border px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)] tabular-nums sm:inline-block"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg)',
              }}
            >
              {entry.baseWeight.toFixed(2)}
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-[var(--muted)]">
            {entry.subtitle}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {/* Feedback Controls: Pin, Hide, Not useful */}
          <div
            data-tour="feedback-controls"
            className="flex items-center rounded-[8px] border p-0.5"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg)',
            }}
            role="group"
            aria-label={`${entry.title} feedback`}
          >
            <button
              type="button"
              onClick={handlePin}
              aria-label={isPinned ? `Unpin ${entry.title}` : `Pin ${entry.title}`}
              title={isPinned ? 'Unpin widget' : 'Pin to primary flow (+0.65)'}
              aria-pressed={isPinned}
              className="inline-flex h-5 items-center gap-0.5 rounded-[6px] px-1 text-[10px] font-medium transition-colors hover:text-[var(--text)]"
              style={
                isPinned
                  ? {
                      backgroundColor:
                        'color-mix(in srgb, var(--accent) 20%, transparent)',
                      color: 'var(--accent)',
                    }
                  : { color: 'var(--muted)' }
              }
            >
              <Pin className="h-3 w-3" />
              <span className="hidden sm:inline">{isPinned ? 'Pinned' : 'Pin'}</span>
            </button>

            <button
              type="button"
              onClick={handleHide}
              aria-label={`Hide ${entry.title}`}
              title="Hide for this intent (-0.45)"
              className="inline-flex h-5 items-center gap-0.5 rounded-[6px] px-1 text-[10px] font-medium text-[var(--muted)] transition-colors hover:bg-rose-500/10 hover:text-rose-400"
            >
              <EyeOff className="h-3 w-3" />
              <span className="hidden sm:inline">Hide</span>
            </button>

            <button
              type="button"
              onClick={handleNotUseful}
              aria-label={`Mark ${entry.title} not useful`}
              title="Not useful (-0.20)"
              className="inline-flex h-5 items-center gap-0.5 rounded-[6px] px-1 text-[10px] font-medium text-[var(--muted)] transition-colors hover:bg-amber-500/10 hover:text-amber-400"
            >
              <MinusCircle className="h-3 w-3" />
              <span className="hidden md:inline">Not useful</span>
            </button>
          </div>

          {onSizeChange && (
            <div
              className="flex items-center rounded-[8px] border p-0.5"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg)',
              }}
              role="group"
              aria-label={`${entry.title} size`}
            >
              {entry.supportedSizes.map((s) => {
                const active = s === size;
                const { icon: Icon, label } = SIZE_ICON_MAP[s];
                return (
                  <button
                    key={s}
                    type="button"
                    title={`${label} view`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSizeChange(entry.id, s);
                    }}
                    className="flex h-5 w-5 items-center justify-center rounded-[6px] transition-colors"
                    style={
                      active
                        ? {
                            backgroundColor:
                              'color-mix(in srgb, var(--accent) 20%, transparent)',
                            color: 'var(--accent)',
                          }
                        : { color: 'var(--muted)' }
                    }
                  >
                    <Icon className="h-3 w-3" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </header>

      <div
        className="flex-1 tabular-nums"
        onClick={() => recordWidgetClick(entry.id)}
      >
        <WidgetComponent size={size} />
      </div>

      <footer
        className="mt-2 flex items-center justify-between gap-2 border-t pt-1.5"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex flex-wrap items-center gap-1">
          {entry.tags.slice(0, size === 'compact' ? 2 : 3).map((tag) => (
            <span
              key={tag}
              className="rounded-[6px] border px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)]"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg)',
              }}
            >
              #{tag}
            </span>
          ))}
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)] tabular-nums">
          {size}
        </span>
      </footer>
    </article>
  );
}
