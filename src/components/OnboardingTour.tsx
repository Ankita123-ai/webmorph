import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, X } from 'lucide-react';

interface TourStep {
  selector: string;
  title: string;
  description: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    selector: '[data-tour="command-bar"]',
    title: '1. Command Bar & Palette (Ctrl+K)',
    description:
      'Describe what you need in plain English (e.g. "Investigate failed transactions") or press Ctrl+K to open the full fuzzy command palette.',
  },
  {
    selector: '[data-tour="signals-toggle"]',
    title: '2. 7 Real-Time Context Signals',
    description:
      'Inspect and adjust Task, Device, Screen Space, History, Urgency, Workflow Stage, and Accessibility. Changing any signal morphs the layout live.',
  },
  {
    selector: '[data-tour="why-button"]',
    title: '3. Explainable "Why this layout?"',
    description:
      'Open this panel anytime to see the inferred intent, confidence score, reasoning, and exact per-widget score breakdown.',
  },
  {
    selector: '[data-tour="feedback-controls"]',
    title: '4. Per-Widget Feedback Loop',
    description:
      'Pin essential widgets to the primary flow, or Hide / mark Not useful to deprioritize noise. Preferences persist across sessions.',
  },
];

interface OnboardingTourProps {
  open: boolean;
  onClose: () => void;
}

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function OnboardingTour({ open, onClose }: OnboardingTourProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState<TargetRect | null>(null);

  const step = TOUR_STEPS[stepIdx] ?? TOUR_STEPS[0];

  useEffect(() => {
    if (!open) return;

    const measure = () => {
      const el = document.querySelector(step.selector);
      if (!el) {
        setRect(null);
        return;
      }
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const box = el.getBoundingClientRect();
      setRect({
        top: Math.max(8, box.top - 4),
        left: Math.max(8, box.left - 4),
        width: box.width + 8,
        height: box.height + 8,
      });
    };

    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open, step.selector]);

  const handleFinishOrSkip = () => {
    setStepIdx(0);
    onClose();
  };

  if (!open) return null;

  const isLast = stepIdx === TOUR_STEPS.length - 1;

  const tooltipTop = rect
    ? Math.min(window.innerHeight - 210, rect.top + rect.height + 12)
    : 120;
  const tooltipLeft = rect
    ? Math.max(12, Math.min(window.innerWidth - 340, rect.left))
    : 16;

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="WebMorph Guided Tour"
    >
      {/* Dim backdrop */}
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-[1px]"
        onClick={handleFinishOrSkip}
      />

      {/* Spotlight highlight box */}
      {rect && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-[10px] border-2 transition-all duration-200"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            borderColor: 'var(--accent)',
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.45)',
          }}
        />
      )}

      {/* Tooltip card */}
      <div
        className="fixed z-10 w-[calc(100vw-24px)] max-w-xs rounded-[12px] border p-4 shadow-2xl"
        style={{
          top: Math.max(16, tooltipTop),
          left: tooltipLeft,
          borderColor: 'var(--border-strong)',
          backgroundColor: 'var(--surface)',
          boxShadow: 'var(--shadow-elevated)',
        }}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--accent)' }}
          >
            <Sparkles className="h-3 w-3" />
            Tour {stepIdx + 1} / {TOUR_STEPS.length}
          </span>
          <button
            type="button"
            onClick={handleFinishOrSkip}
            aria-label="Skip guided tour"
            title="Skip tour"
            className="rounded p-1 text-[var(--muted)] hover:text-[var(--text)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <h3 className="text-xs font-semibold text-[var(--text)]">{step.title}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
          {step.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleFinishOrSkip}
            className="text-[11px] font-medium text-[var(--muted)] hover:text-[var(--text)]"
          >
            Skip tour
          </button>

          <div className="flex items-center gap-1.5">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                aria-label="Previous tour step"
                className="inline-flex items-center gap-1 rounded-[8px] border bg-[var(--bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--text)]"
                style={{ borderColor: 'var(--border)' }}
              >
                <ArrowLeft className="h-3 w-3" />
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) {
                  handleFinishOrSkip();
                } else {
                  setStepIdx((i) => i + 1);
                }
              }}
              aria-label={isLast ? 'Finish guided tour' : 'Next tour step'}
              className="inline-flex items-center gap-1 rounded-[8px] px-3 py-1 text-[11px] font-medium text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {isLast ? 'Finish' : 'Next'}
              {!isLast && <ArrowRight className="h-3 w-3" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
