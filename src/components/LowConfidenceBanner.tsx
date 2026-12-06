import { HelpCircle, Sparkles, X } from 'lucide-react';
import { useMorphStore } from '../store/morphStore';

const SUGGESTED_INTENTS = [
  {
    label: 'Investigate failed transactions',
    query: 'Investigate failed transactions',
  },
  {
    label: 'Fraud right now',
    query: 'Fraud right now',
  },
  {
    label: 'Executive summary',
    query: 'Executive summary',
  },
];

export function LowConfidenceBanner() {
  const lowConfidenceQuery = useMorphStore((s) => s.lowConfidenceQuery);
  const currentConfidence = useMorphStore((s) => s.currentSpec.confidence);
  const submitIntent = useMorphStore((s) => s.submitIntent);
  const clearLowConfidence = useMorphStore((s) => s.clearLowConfidence);

  if (!lowConfidenceQuery) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b px-4 py-3 sm:px-6"
      style={{
        borderColor: 'color-mix(in srgb, var(--warning) 35%, var(--border))',
        backgroundColor: 'color-mix(in srgb, var(--warning) 8%, var(--surface))',
      }}
    >
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <HelpCircle className="h-4 w-4 shrink-0 text-[#F59E0B]" />
          <div className="text-xs">
            <span className="font-semibold text-[var(--text)]">
              I wasn&apos;t sure what you meant
            </span>{' '}
            <span className="text-[var(--muted)]">
              by &ldquo;{lowConfidenceQuery}&rdquo; (confidence{' '}
              <span className="font-mono tabular-nums">
                {Math.round(currentConfidence * 100)}%
              </span>
              ). Try one of these workflows instead:
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {SUGGESTED_INTENTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => submitIntent(item.query)}
              className="inline-flex items-center gap-1 rounded-[8px] border bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)]"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              <Sparkles className="h-3 w-3" style={{ color: 'var(--accent)' }} />
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={clearLowConfidence}
            aria-label="Dismiss low confidence notice"
            title="Dismiss and keep Full Dashboard"
            className="rounded p-1 text-[var(--muted)] hover:text-[var(--text)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
