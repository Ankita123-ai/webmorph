import { EyeOff, Maximize2, Minimize2, MinusCircle, Pin, Square } from 'lucide-react';
import { useFeedbackStore } from '../../store/feedbackStore';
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

  const isPinned = useFeedbackStore(
    (s) => Boolean(s.pinned[currentIntent]?.[entry.id]),
  );
  const pinWidget = useFeedbackStore((s) => s.pinWidget);
  const hideWidget = useFeedbackStore((s) => s.hideWidget);
  const markNotUseful = useFeedbackStore((s) => s.markNotUseful);

  const handlePin = (e: React.MouseEvent) => {
    e.stopPropagation();
    pinWidget(currentIntent, currentLabel, entry.id);
    recomputeWithFeedback();
  };

  const handleHide = (e: React.MouseEvent) => {
    e.stopPropagation();
    hideWidget(currentIntent, currentLabel, entry.id);
    recomputeWithFeedback();
  };

  const handleNotUseful = (e: React.MouseEvent) => {
    e.stopPropagation();
    markNotUseful(currentIntent, currentLabel, entry.id);
    recomputeWithFeedback();
  };

  return (
    <article
      data-widget-id={entry.id}
      data-widget-size={size}
      className={`group flex h-full flex-col justify-between rounded-xl border bg-[#111114] p-4 transition-colors ${
        highlighted
          ? 'border-[#6366F1]/60 ring-1 ring-[#6366F1]/30'
          : isPinned
            ? 'border-[#6366F1]/40'
            : 'border-white/[0.08] hover:border-white/[0.15]'
      } ${className}`}
    >
      <header className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          {stepBadge && (
            <div className="mb-1 inline-flex items-center gap-1 rounded bg-[#6366F1]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#A5B4FC]">
              {stepBadge}
            </div>
          )}
          <div className="flex items-center gap-2">
            <h2 className="truncate text-[13px] font-medium tracking-tight text-zinc-100">
              {entry.title}
            </h2>
            <span className="hidden rounded border border-white/[0.06] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 sm:inline-block">
              w:{entry.baseWeight.toFixed(2)}
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-zinc-500">
            {entry.subtitle}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {/* Feedback Controls: Pin, Hide, Not useful */}
          <div
            className="flex items-center rounded-md border border-white/[0.08] bg-[#09090B]/70 p-0.5"
            role="group"
            aria-label={`${entry.title} feedback`}
          >
            <button
              type="button"
              onClick={handlePin}
              title={isPinned ? 'Unpin widget' : 'Pin to primary flow (+0.65)'}
              aria-pressed={isPinned}
              className={`inline-flex h-5 items-center gap-0.5 rounded px-1 text-[10px] font-medium transition-colors ${
                isPinned
                  ? 'bg-[#6366F1]/25 text-[#A5B4FC]'
                  : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              <Pin className="h-3 w-3" />
              <span className="hidden sm:inline">{isPinned ? 'Pinned' : 'Pin'}</span>
            </button>

            <button
              type="button"
              onClick={handleHide}
              title="Hide for this intent (-0.45)"
              className="inline-flex h-5 items-center gap-0.5 rounded px-1 text-[10px] font-medium text-zinc-500 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
            >
              <EyeOff className="h-3 w-3" />
              <span className="hidden sm:inline">Hide</span>
            </button>

            <button
              type="button"
              onClick={handleNotUseful}
              title="Not useful (-0.20)"
              className="inline-flex h-5 items-center gap-0.5 rounded px-1 text-[10px] font-medium text-zinc-500 transition-colors hover:bg-amber-500/10 hover:text-amber-300"
            >
              <MinusCircle className="h-3 w-3" />
              <span className="hidden md:inline">Not useful</span>
            </button>
          </div>

          {onSizeChange && (
            <div
              className="flex items-center rounded-md border border-white/[0.08] bg-[#09090B]/70 p-0.5"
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
                    className={`flex h-5 w-5 items-center justify-center rounded transition-colors ${
                      active
                        ? 'bg-[#6366F1]/20 text-[#A5B4FC]'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </header>

      <div className="flex-1">
        <WidgetComponent size={size} />
      </div>

      <footer className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.05] pt-2">
        <div className="flex flex-wrap items-center gap-1">
          {entry.tags.slice(0, size === 'compact' ? 2 : 3).map((tag) => (
            <span
              key={tag}
              className="rounded bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-zinc-500"
            >
              #{tag}
            </span>
          ))}
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-600">
          {size}
        </span>
      </footer>
    </article>
  );
}
