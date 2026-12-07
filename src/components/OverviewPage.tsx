import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  Rows3,
  Sparkles,
} from 'lucide-react';
import { WIDGET_REGISTRY } from '../registry/widgetRegistry';
import { useMorphStore } from '../store/morphStore';
import type { WidgetCategory, WidgetRegistryEntry, WidgetSize } from '../types/widget';
import { WidgetShell } from './ui/WidgetShell';

const EXAMPLE_CHIPS = [
  'Investigate failed transactions',
  'Fraud right now',
  'Executive summary',
  'Process refunds',
  'Check settlement',
] as const;

const CATEGORY_SECTIONS: {
  id: WidgetCategory;
  title: string;
  subtitle: string;
  accent: string;
}[] = [
  {
    id: 'revenue',
    title: 'Revenue and Auth',
    subtitle: 'Gross volume, approval funnel, payment mix, and retry lift',
    accent: 'var(--intent-revenue)',
  },
  {
    id: 'reliability',
    title: 'Reliability and SLA',
    subtitle: 'Failed transactions, error rates, latency, routing, and incidents',
    accent: 'var(--intent-failures)',
  },
  {
    id: 'risk',
    title: 'Risk and Fraud',
    subtitle: 'Velocity blocks, 3DS challenge flow, and representment disputes',
    accent: 'var(--intent-fraud)',
  },
  {
    id: 'settlement',
    title: 'Settlement and FX',
    subtitle: 'Payout rails, refunds queue, reserve liquidity, and FX positions',
    accent: 'var(--intent-settlement)',
  },
  {
    id: 'merchants',
    title: 'Merchants and KYC',
    subtitle: 'Top enterprise accounts and underwriting compliance queues',
    accent: 'var(--accent)',
  },
];

interface LazySlideCardProps {
  entry: WidgetRegistryEntry;
  size: WidgetSize;
  eager: boolean;
  onSizeChange: (id: string, nextSize: WidgetSize) => void;
}

function LazySlideCard({ entry, size, eager, onSizeChange }: LazySlideCardProps) {
  const holderRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(eager);

  useEffect(() => {
    if (visible) return;
    const node = holderRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((item) => item.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '160px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div ref={holderRef} className="h-full min-w-0">
      {visible ? (
        <WidgetShell
          entry={entry}
          size={size}
          onSizeChange={onSizeChange}
          className="h-full"
        />
      ) : (
        <div
          className="wm-card flex h-full min-h-[188px] flex-col justify-between p-4"
          aria-busy="true"
        >
          <div>
            <div className="h-3.5 w-2/3 animate-pulse rounded bg-white/10" />
            <div className="mt-2 h-2.5 w-1/2 animate-pulse rounded bg-white/5" />
          </div>
          <div className="space-y-2">
            <div className="h-8 w-full animate-pulse rounded-lg bg-white/5" />
            <div className="h-8 w-full animate-pulse rounded-lg bg-white/5" />
          </div>
        </div>
      )}
    </div>
  );
}

interface CategoryCarouselSectionProps {
  section: (typeof CATEGORY_SECTIONS)[number];
  widgets: WidgetRegistryEntry[];
  sizeOverrides: Record<string, WidgetSize>;
  onSizeChange: (id: string, nextSize: WidgetSize) => void;
}

function CategoryCarouselSection({
  section,
  widgets,
  sizeOverrides,
  onSizeChange,
}: CategoryCarouselSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const dragStateRef = useRef<{ active: boolean; startX: number; scrollLeft: number }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
  });

  const handleScrollTrack = () => {
    const el = trackRef.current;
    if (!el || widgets.length <= 1) return;
    const slide = el.firstElementChild as HTMLElement | null;
    const stepPx = slide ? slide.offsetWidth + 16 : 320;
    const nextIdx = Math.min(
      widgets.length - 1,
      Math.max(0, Math.round(el.scrollLeft / stepPx)),
    );
    setActiveIndex(nextIdx);
  };

  const scrollToSlide = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(widgets.length - 1, index));
    const slide = el.children[clamped] as HTMLElement | undefined;
    if (slide) {
      el.scrollTo({ left: slide.offsetLeft, behavior: 'smooth' });
      setActiveIndex(clamped);
    }
  };

  return (
    <section aria-label={section.title} className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <span
            className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: section.accent }}
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold tracking-tight text-[var(--text)]">
                {section.title}
              </h2>
              <span className="rounded-full bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-[var(--muted)]">
                {widgets.length}
              </span>
            </div>
            <p className="text-xs text-[var(--muted)]">{section.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {!expanded && widgets.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label={`Previous ${section.title} widget`}
                className="flex h-7 w-7 items-center justify-center rounded-lg border text-[var(--text)] transition-colors hover:bg-white/[0.06] disabled:opacity-35"
                style={{ borderColor: 'var(--border)' }}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex + 1)}
                disabled={activeIndex >= widgets.length - 1}
                aria-label={`Next ${section.title} widget`}
                className="flex h-7 w-7 items-center justify-center rounded-lg border text-[var(--text)] transition-colors hover:bg-white/[0.06] disabled:opacity-35"
                style={{ borderColor: 'var(--border)' }}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-white/[0.06]"
            style={{ borderColor: 'var(--border)' }}
          >
            {expanded ? (
              <>
                <Rows3 className="h-3.5 w-3.5 text-[var(--muted)]" />
                Slider
              </>
            ) : (
              <>
                <Grid2x2 className="h-3.5 w-3.5 text-[var(--muted)]" />
                See all
              </>
            )}
          </button>
        </div>
      </div>

      {expanded ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {widgets.map((entry) => (
            <LazySlideCard
              key={entry.id}
              entry={entry}
              size={sizeOverrides[entry.id] ?? 'compact'}
              eager
              onSizeChange={onSizeChange}
            />
          ))}
        </div>
      ) : (
        <div>
          <div
            ref={trackRef}
            onScroll={handleScrollTrack}
            onMouseDown={(e) => {
              const target = e.target as HTMLElement;
              if (target.closest('button, a, input, select')) return;
              const el = trackRef.current;
              if (!el) return;
              dragStateRef.current = {
                active: true,
                startX: e.pageX - el.offsetLeft,
                scrollLeft: el.scrollLeft,
              };
            }}
            onMouseMove={(e) => {
              const el = trackRef.current;
              if (!dragStateRef.current.active || !el) return;
              e.preventDefault();
              const x = e.pageX - el.offsetLeft;
              el.scrollLeft =
                dragStateRef.current.scrollLeft - (x - dragStateRef.current.startX);
            }}
            onMouseUp={() => {
              dragStateRef.current.active = false;
            }}
            onMouseLeave={() => {
              dragStateRef.current.active = false;
            }}
            className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 select-none"
          >
            {widgets.map((entry, idx) => (
              <div
                key={entry.id}
                className="w-[88%] shrink-0 snap-start sm:w-[48%] xl:w-[32%]"
              >
                <LazySlideCard
                  entry={entry}
                  size={sizeOverrides[entry.id] ?? 'compact'}
                  eager={idx < 3}
                  onSizeChange={onSizeChange}
                />
              </div>
            ))}
          </div>

          {widgets.length > 1 && (
            <div className="mt-2 flex items-center justify-center gap-1.5">
              {widgets.map((entry, idx) => (
                <button
                  key={entry.id}
                  type="button"
                  aria-label={`Jump to ${entry.title}`}
                  onClick={() => scrollToSlide(idx)}
                  className="h-1.5 rounded-full transition-all"
                  style={{
                    width: activeIndex === idx ? '18px' : '6px',
                    backgroundColor:
                      activeIndex === idx ? section.accent : 'var(--border-strong)',
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

interface OverviewPageProps {
  onMorphToWorkspace: () => void;
}

export function OverviewPage({ onMorphToWorkspace }: OverviewPageProps) {
  const [heroPrompt, setHeroPrompt] = useState('');
  const [sizeOverrides, setSizeOverrides] = useState<Record<string, WidgetSize>>({});

  const submitIntent = useMorphStore((s) => s.submitIntent);
  const setCommandInputDraft = useMorphStore((s) => s.setCommandInputDraft);

  const runGoal = (goalText: string) => {
    setCommandInputDraft(goalText);
    const spec = submitIntent(goalText);
    if (spec.intent !== 'full_dashboard') {
      onMorphToWorkspace();
    }
  };

  const handleHeroSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!heroPrompt.trim()) return;
    runGoal(heroPrompt);
  };

  const handleSizeChange = (id: string, nextSize: WidgetSize) => {
    setSizeOverrides((prev) => ({ ...prev, [id]: nextSize }));
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Intent Prompt Hero Card */}
      <section
        aria-label="Intent Prompt"
        className="wm-card overflow-hidden p-5 sm:p-6"
        style={{
          background:
            'radial-gradient(circle at 95% 10%, color-mix(in srgb, var(--accent) 14%, transparent), transparent 45%), var(--surface)',
        }}
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              <Sparkles className="h-3 w-3" />
              Intent-Driven Morphing
            </span>
            <h2 className="mt-1.5 text-lg font-bold tracking-tight text-[var(--text)] sm:text-xl">
              What are you working on right now?
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)] sm:text-sm">
              Pick a common payments workflow or describe your own goal to collapse 20
              widgets into a focused step-by-step workspace.
            </p>
          </div>

          <form
            onSubmit={handleHeroSubmit}
            className="flex w-full max-w-md items-center gap-2"
          >
            <input
              type="text"
              value={heroPrompt}
              onChange={(e) => setHeroPrompt(e.target.value)}
              placeholder="e.g. investigate 5xx failures on Adyen..."
              aria-label="Intent prompt"
              className="min-w-0 flex-1 rounded-[10px] border px-3 py-2 text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg)',
              }}
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-[10px] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:text-sm"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              Morph
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
            Try:
          </span>
          {EXAMPLE_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => runGoal(chip)}
              className="rounded-full border px-3 py-1 text-xs font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:bg-white/[0.06]"
              style={{ borderColor: 'var(--border)' }}
            >
              {chip}
            </button>
          ))}
        </div>
      </section>

      {/* 5 Category Sliders */}
      <div className="space-y-8">
        {CATEGORY_SECTIONS.map((section) => {
          const widgets = WIDGET_REGISTRY.filter((w) => w.category === section.id);
          return (
            <CategoryCarouselSection
              key={section.id}
              section={section}
              widgets={widgets}
              sizeOverrides={sizeOverrides}
              onSizeChange={handleSizeChange}
            />
          );
        })}
      </div>
    </div>
  );
}
