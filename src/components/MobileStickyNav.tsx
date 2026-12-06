import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useMorphStore } from '../store/morphStore';

export function MobileStickyNav() {
  const currentSpec = useMorphStore((s) => s.currentSpec);
  const signals = useMorphStore((s) => s.signals);
  const activeStepIndex = useMorphStore((s) => s.activeStepIndex);
  const nextStep = useMorphStore((s) => s.nextStep);
  const prevStep = useMorphStore((s) => s.prevStep);

  const isMorphed = currentSpec.intent !== 'full_dashboard';
  const showForDevice =
    signals.device === 'mobile' || signals.screenSpace === 'constrained';

  if (!isMorphed || !showForDevice || currentSpec.flow.length <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Mobile workflow step navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t px-4 py-2.5 backdrop-blur-md md:hidden"
      style={{
        borderColor: 'var(--border-strong)',
        backgroundColor: 'color-mix(in srgb, var(--surface) 94%, transparent)',
      }}
    >
      <div className="mx-auto flex max-w-md items-center justify-between gap-2">
        <button
          type="button"
          onClick={prevStep}
          disabled={activeStepIndex <= 0}
          aria-label="Previous workflow step"
          title="Previous step"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-[8px] border bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-40"
          style={{ borderColor: 'var(--border)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        <div className="min-w-0 text-center">
          <div
            className="font-mono text-[10px] font-semibold uppercase tracking-wider tabular-nums"
            style={{ color: 'var(--accent)' }}
          >
            Step {activeStepIndex + 1} / {currentSpec.flow.length}
          </div>
          <div className="truncate text-xs font-medium text-[var(--text)]">
            {currentSpec.navigation[activeStepIndex] ?? 'Active Step'}
          </div>
        </div>

        <button
          type="button"
          onClick={nextStep}
          disabled={activeStepIndex >= currentSpec.flow.length - 1}
          aria-label="Next workflow step"
          title="Next step"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          Next
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </nav>
  );
}
