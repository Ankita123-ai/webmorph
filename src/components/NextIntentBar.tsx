import { ArrowRight, Sparkles } from 'lucide-react';
import { NEXT_INTENT_SUGGESTIONS } from '../engine/intentMetadata';
import { useMorphStore } from '../store/morphStore';

export function NextIntentBar() {
  const currentIntent = useMorphStore((s) => s.currentSpec.intent);
  const submitIntent = useMorphStore((s) => s.submitIntent);

  if (currentIntent === 'full_dashboard') return null;

  const suggestions = NEXT_INTENT_SUGGESTIONS[currentIntent] ?? [];
  if (suggestions.length === 0) return null;

  return (
    <section
      aria-label="Next-Intent Suggestions"
      className="mt-6 rounded-xl border border-white/[0.08] bg-[#111114] p-3.5"
    >
      <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
        <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
        Suggested Next Workflow
      </div>

      <div className="flex flex-wrap gap-2">
        {suggestions.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => submitIntent(item.query)}
            className="group flex items-center gap-2 rounded-lg border border-white/[0.09] bg-[#09090B] px-3 py-2 text-left transition-colors hover:border-[#6366F1]/50 hover:bg-[#6366F1]/12"
          >
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-100">
                <span>{item.label}</span>
                <ArrowRight className="h-3 w-3 text-[#6366F1] transition-transform group-hover:translate-x-0.5" />
              </div>
              <div className="text-[10px] text-zinc-500">{item.reason}</div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
