import { Columns2, X } from 'lucide-react';
import { getClickComparison } from '../engine/intentMetadata';
import { WIDGET_REGISTRY, getWidgetById } from '../registry/widgetRegistry';
import { useMorphStore } from '../store/morphStore';
import { Badge } from './ui/Badge';
import { WidgetShell } from './ui/WidgetShell';

export function BeforeAfterCompare() {
  const currentSpec = useMorphStore((s) => s.currentSpec);
  const toggleCompareMode = useMorphStore((s) => s.toggleCompareMode);

  const comparison = getClickComparison(currentSpec.intent);
  const flowEntries = currentSpec.flow
    .map((id) => getWidgetById(id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
  const secondaryEntries = currentSpec.secondary
    .map((id) => getWidgetById(id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  return (
    <section
      aria-label="Before and After Comparison"
      className="flex-1 p-4 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#111114] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Columns2 className="h-4 w-4 text-[#6366F1]" />
          <span className="text-xs font-semibold text-zinc-100">
            Before / After Layout Comparison
          </span>
          <Badge tone="neutral">Before: 20 static widgets</Badge>
          <Badge tone="indigo">
            After: {flowEntries.length} flow + {secondaryEntries.length} rail ({currentSpec.hidden.length} hidden)
          </Badge>
          {comparison.clicksSaved > 0 && (
            <Badge tone="emerald">{comparison.pctFaster}% fewer clicks</Badge>
          )}
        </div>
        <button
          type="button"
          onClick={toggleCompareMode}
          className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#09090B] px-2.5 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.2]"
        >
          <X className="h-3.5 w-3.5" />
          Exit Compare
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* BEFORE: Static 20-Widget Dashboard */}
        <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-4">
          <div className="mb-3 flex items-center justify-between border-b border-white/[0.06] pb-2">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Before · Static 20-Widget Dashboard
              </h2>
              <p className="text-[11px] text-zinc-500">
                Unfiltered grid · {comparison.staticClicks} manual clicks required
              </p>
            </div>
            <Badge tone="neutral">20/20</Badge>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {WIDGET_REGISTRY.map((entry) => (
              <WidgetShell key={entry.id} entry={entry} size="compact" />
            ))}
          </div>
        </div>

        {/* AFTER: Morphed WebMorph Layout */}
        <div className="rounded-xl border border-[#6366F1]/35 bg-[#0B0B0E] p-4">
          <div className="mb-3 flex items-center justify-between border-b border-white/[0.06] pb-2">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#A5B4FC]">
                After · Morphed ({currentSpec.label})
              </h2>
              <p className="text-[11px] text-zinc-400">
                Ordered workflow · {comparison.webmorphClicks} clicks ·{' '}
                {currentSpec.hidden.length} noise widgets removed
              </p>
            </div>
            <Badge tone="indigo">
              {flowEntries.length + secondaryEntries.length}/20
            </Badge>
          </div>

          <div className="space-y-3">
            {flowEntries.map((entry, idx) => (
              <WidgetShell
                key={entry.id}
                entry={entry}
                size="standard"
                stepBadge={
                  currentSpec.intent === 'full_dashboard'
                    ? undefined
                    : `Step 0${idx + 1} · ${currentSpec.navigation[idx] ?? 'Step'}`
                }
                highlighted={idx === 0 && currentSpec.intent !== 'full_dashboard'}
              />
            ))}

            {secondaryEntries.length > 0 && (
              <div className="border-t border-white/[0.08] pt-3">
                <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Supporting Rail ({secondaryEntries.length})
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {secondaryEntries.map((entry) => (
                    <WidgetShell key={entry.id} entry={entry} size="compact" />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
