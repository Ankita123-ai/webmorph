import { RotateCcw, Sparkles } from 'lucide-react';
import { useUserMemoryStore } from '../store/userMemoryStore';

export function WelcomeBackCard() {
  const prompt = useUserMemoryStore((s) => s.welcomeBackPrompt);
  const resumeLastIntent = useUserMemoryStore((s) => s.resumeLastIntent);
  const startFreshSession = useUserMemoryStore((s) => s.startFreshSession);

  if (!prompt) return null;

  return (
    <div
      role="region"
      aria-label="Resume previous workspace"
      className="mx-auto mt-3 w-full max-w-[1680px] px-4 sm:px-6"
    >
      <div
        className="flex flex-col justify-between gap-3 rounded-[14px] border px-4 py-3 sm:flex-row sm:items-center"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'color-mix(in srgb, var(--accent) 40%, var(--border))',
          boxShadow: 'var(--card-top-tint), var(--shadow-card)',
        }}
      >
        <div className="flex items-center gap-3">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: 'rgba(91, 91, 240, 0.14)',
              color: 'var(--accent)',
            }}
          >
            <Sparkles className="h-4 w-4" />
          </span>
          <p className="text-xs sm:text-sm text-[var(--text)]">
            <span className="font-semibold">Welcome back, {prompt.name}.</span>{' '}
            <span className="text-[var(--muted)]">
              Resume{' '}
              <strong className="font-medium text-[var(--text)]">
                {prompt.intentLabel}
              </strong>
              ?
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={startFreshSession}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-white/[0.06]"
            style={{ borderColor: 'var(--border)' }}
          >
            <RotateCcw className="h-3.5 w-3.5 text-[var(--muted)]" />
            Start fresh
          </button>
          <button
            type="button"
            onClick={resumeLastIntent}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            Resume
          </button>
        </div>
      </div>
    </div>
  );
}
