import { Activity, EyeOff, MousePointerClick, Sparkles } from 'lucide-react';
import { useFeedbackStore } from '../store/feedbackStore';
import { useMorphStore } from '../store/morphStore';

export function MetricsStrip() {
  const currentSpec = useMorphStore((s) => s.currentSpec);
  const sessionClicksSaved = useMorphStore((s) => s.sessionClicksSaved);
  const adaptationCount = useFeedbackStore((s) => s.adaptationLog.length);

  const confidencePct = Math.round(currentSpec.confidence * 100);

  return (
    <div
      aria-label="Live Morph Metrics Strip"
      className="border-b bg-[var(--surface)] px-4 py-1.5 sm:px-6"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="mx-auto grid max-w-[1680px] grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-[11px]">
          <EyeOff className="h-3.5 w-3.5 text-[var(--muted)]" />
          <span className="text-[var(--muted)]">Widgets hidden:</span>
          <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
            {currentSpec.hidden.length}/20
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px]">
          <MousePointerClick className="h-3.5 w-3.5 text-[#10B981]" />
          <span className="text-[var(--muted)]">Clicks saved:</span>
          <span className="font-mono font-semibold text-[#10B981] tabular-nums">
            {sessionClicksSaved}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px]">
          <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
          <span className="text-[var(--muted)]">Adaptation events:</span>
          <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
            {adaptationCount}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px]">
          <Activity className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
          <span className="text-[var(--muted)]">Confidence:</span>
          <span className="font-mono font-semibold text-[var(--text)] tabular-nums">
            {confidencePct}%
          </span>
          <div
            className="hidden h-1.5 w-16 overflow-hidden rounded-full sm:block"
            style={{ backgroundColor: 'var(--border)' }}
          >
            <div
              className="wm-accent-transition h-full rounded-full"
              style={{
                width: `${confidencePct}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
