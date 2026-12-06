import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { useExplainabilityStore } from '../store/explainabilityStore';
import { useInteractionStore } from '../store/interactionStore';
import { useMorphStore } from '../store/morphStore';

export function ImplicitIntentChip() {
  const activeSuggestion = useInteractionStore((s) => s.activeSuggestion);
  const acceptSuggestion = useInteractionStore((s) => s.acceptSuggestion);
  const dismissSuggestion = useInteractionStore((s) => s.dismissSuggestion);
  const layoutLocked = useExplainabilityStore((s) => s.layoutLocked);
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const reducedMotion = useMorphStore(
    (s) => s.signals.accessibility === 'reduced-motion',
  );

  const instant = a11yMode || reducedMotion;
  const visibleSuggestion = layoutLocked ? null : activeSuggestion;

  return (
    <AnimatePresence>
      {visibleSuggestion && (
        <motion.aside
          aria-label="Implicit intent suggestion"
          initial={{ opacity: 0, y: instant ? 0 : 12, scale: instant ? 1 : 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: instant ? 0 : 10, scale: instant ? 1 : 0.96 }}
          transition={instant ? { duration: 0 } : { duration: 0.2 }}
          className="fixed bottom-20 right-4 z-35 max-w-sm rounded-[12px] border p-3 shadow-2xl sm:bottom-10"
          style={{
            borderColor: 'color-mix(in srgb, var(--accent) 55%, var(--border-strong))',
            backgroundColor: 'var(--surface)',
            boxShadow: 'var(--shadow-elevated)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
              <Sparkles
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: 'var(--accent)' }}
              />
              <span>Looks like you&apos;re {visibleSuggestion.label}. Morph?</span>
            </div>
            <button
              type="button"
              onClick={dismissSuggestion}
              aria-label="Dismiss implicit suggestion"
              title="Dismiss"
              className="rounded p-0.5 text-[var(--muted)] hover:text-[var(--text)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-1">
            {visibleSuggestion.evidence.map((ev) => (
              <span
                key={ev}
                className="rounded-[5px] border px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)]"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: 'var(--bg)',
                }}
              >
                {ev}
              </span>
            ))}
          </div>

          <div className="mt-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={acceptSuggestion}
              className="rounded-[6px] px-2.5 py-1 text-[11px] font-medium text-white hover:opacity-90"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              Morph
            </button>
            <button
              type="button"
              onClick={dismissSuggestion}
              className="rounded-[6px] border px-2 py-1 text-[11px] font-medium text-[var(--muted)] hover:text-[var(--text)]"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
            >
              Not now
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
