import { useState } from 'react';
import { ChevronDown, ChevronUp, Gauge } from 'lucide-react';
import { getClickComparison } from '../engine/intentMetadata';
import { useMorphStore } from '../store/morphStore';
import { Badge } from './ui/Badge';

export function ClicksSavedBanner() {
  const [expanded, setExpanded] = useState(false);
  const currentSpec = useMorphStore((s) => s.currentSpec);
  const sessionClicksSaved = useMorphStore((s) => s.sessionClicksSaved);

  const isMorphed = currentSpec.intent !== 'full_dashboard';
  const comparison = getClickComparison(currentSpec.intent);

  return (
    <div className="border-b border-white/[0.08] bg-[#0B0B0F] px-4 py-1.5 sm:px-6">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 font-medium text-[#6EE7B7]">
            <Gauge className="h-3.5 w-3.5 text-[#10B981]" />
            Clicks Saved
          </span>

          {isMorphed ? (
            <span className="font-mono text-zinc-200 tabular-nums">
              Static: {comparison.staticClicks} clicks / WebMorph:{' '}
              {comparison.webmorphClicks} clicks,{' '}
              <span className="font-semibold text-[#10B981]">
                {comparison.pctFaster}% faster
              </span>
            </span>
          ) : (
            <span className="text-zinc-400">
              Morph into an intent to eliminate menu navigation and manual filtering
            </span>
          )}

          <Badge tone="emerald">
            Session total: {sessionClicksSaved} clicks saved
          </Badge>
        </div>

        {isMorphed && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 rounded border border-white/[0.08] bg-[#111114] px-2 py-0.5 text-[10px] font-medium text-zinc-300 transition-colors hover:border-white/[0.16] hover:text-white"
          >
            {expanded ? 'Hide click path' : 'Compare click paths'}
            {expanded ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </button>
        )}
      </div>

      {expanded && isMorphed && (
        <div className="mx-auto mt-2 grid max-w-[1680px] grid-cols-1 gap-3 border-t border-white/[0.06] pt-2 pb-1.5 md:grid-cols-2">
          <div className="rounded-lg border border-white/[0.07] bg-[#111114] p-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-zinc-300">
                Static Dashboard Path
              </span>
              <span className="font-mono text-rose-300 tabular-nums">
                {comparison.staticClicks} clicks
              </span>
            </div>
            <ol className="grid grid-cols-1 gap-1 text-[11px] text-zinc-400 sm:grid-cols-2">
              {comparison.staticSteps.map((step, i) => (
                <li key={step} className="flex items-start gap-1.5">
                  <span className="font-mono text-[10px] text-zinc-600 tabular-nums">
                    {String(i + 1).padStart(2, '0')}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-lg border border-[#10B981]/30 bg-[#10B981]/[0.04] p-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#6EE7B7]">
                WebMorph Path
              </span>
              <span className="font-mono text-[#10B981] tabular-nums">
                {comparison.webmorphClicks} clicks ({comparison.pctFaster}% faster)
              </span>
            </div>
            <ol className="space-y-1 text-[11px] text-zinc-200">
              {comparison.webmorphSteps.map((step, i) => (
                <li key={step} className="flex items-start gap-1.5">
                  <span className="font-mono text-[10px] text-[#10B981] tabular-nums">
                    {String(i + 1).padStart(2, '0')}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
