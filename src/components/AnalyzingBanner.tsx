import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useMorphStore } from '../store/morphStore';

export function AnalyzingBanner() {
  const analyzing = useMorphStore((s) => s.analyzing);

  if (!analyzing || !analyzing.active) return null;

  const pct = Math.round(analyzing.targetConfidence * 100);

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b px-4 py-2.5 sm:px-6"
      style={{
        borderColor: 'var(--border)',
        backgroundColor: 'color-mix(in srgb, var(--accent) 8%, var(--surface))',
      }}
    >
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <Loader2
            className="h-3.5 w-3.5 animate-spin"
            style={{ color: 'var(--accent)' }}
          />
          <span className="font-medium text-[var(--text)]">
            Analyzing intent for &ldquo;{analyzing.query}&rdquo;...
          </span>
          <span className="font-mono text-[11px] text-[var(--muted)]">
            → {analyzing.targetLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">
            Confidence {pct}%
          </span>
          <div
            className="h-1.5 w-32 overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--border)' }}
          >
            <motion.div
              initial={{ width: '8%' }}
              animate={{ width: `${Math.max(12, pct)}%` }}
              transition={{ duration: 0.32, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{ backgroundColor: 'var(--accent)' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
