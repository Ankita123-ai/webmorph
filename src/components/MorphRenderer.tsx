import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, EyeOff } from 'lucide-react';
import { WIDGET_REGISTRY, getWidgetById } from '../registry/widgetRegistry';
import { useMorphStore } from '../store/morphStore';
import type { WidgetSize } from '../types/widget';
import { NextIntentBar } from './NextIntentBar';
import { Badge } from './ui/Badge';
import { WidgetShell } from './ui/WidgetShell';

const WIDGET_SPAN_CLASSES: Record<WidgetSize, string> = {
  compact: 'col-span-12 md:col-span-6 xl:col-span-3',
  standard: 'col-span-12 md:col-span-6 xl:col-span-4',
  expanded: 'col-span-12 xl:col-span-8',
};

const SPRING_TRANSITION = {
  type: 'spring' as const,
  stiffness: 270,
  damping: 27,
  mass: 0.9,
};

const INSTANT_TRANSITION = {
  duration: 0,
};

function resolveSupportedSize(
  supportedSizes: WidgetSize[],
  preferred: WidgetSize,
): WidgetSize {
  if (supportedSizes.includes(preferred)) return preferred;
  if (supportedSizes.includes('standard')) return 'standard';
  return supportedSizes[0] ?? 'standard';
}

function getFlowWidgetSize(
  density: 'compact' | 'focused' | 'expanded',
  isFocusedStep: boolean,
  supportedSizes: WidgetSize[],
): WidgetSize {
  if (density === 'compact') {
    return resolveSupportedSize(supportedSizes, 'compact');
  }
  if (density === 'expanded') {
    return resolveSupportedSize(supportedSizes, 'expanded');
  }
  return resolveSupportedSize(supportedSizes, isFocusedStep ? 'expanded' : 'standard');
}

function getSecondaryWidgetSize(
  density: 'compact' | 'focused' | 'expanded',
  supportedSizes: WidgetSize[],
): WidgetSize {
  if (density === 'expanded') {
    return resolveSupportedSize(supportedSizes, 'standard');
  }
  return resolveSupportedSize(supportedSizes, 'compact');
}

export function MorphRenderer() {
  const currentSpec = useMorphStore((s) => s.currentSpec);
  const signals = useMorphStore((s) => s.signals);
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const activeStepIndex = useMorphStore((s) => s.activeStepIndex);
  const setActiveStepIndex = useMorphStore((s) => s.setActiveStepIndex);
  const nextStep = useMorphStore((s) => s.nextStep);
  const prevStep = useMorphStore((s) => s.prevStep);
  const activeCategoryFilter = useMorphStore((s) => s.activeCategoryFilter);

  const reducedMotion = a11yMode || signals.accessibility === 'reduced-motion';
  const transition = reducedMotion ? INSTANT_TRANSITION : SPRING_TRANSITION;
  const isFullDashboard = currentSpec.intent === 'full_dashboard';
  const isMobile = signals.device === 'mobile';
  const singleColumn = isMobile || a11yMode;

  const flowEntries = currentSpec.flow
    .map((id) => getWidgetById(id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  const secondaryEntries = currentSpec.secondary
    .map((id) => getWidgetById(id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  const visibleFullDashboardEntries = isFullDashboard
    ? flowEntries.filter(
        (entry) =>
          activeCategoryFilter === 'all' || entry.category === activeCategoryFilter,
      )
    : flowEntries;

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <LayoutGroup>
        <div className="flex-1 p-4 sm:p-6">
          {isFullDashboard ? (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-zinc-200">
                    Full Dashboard
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                    {visibleFullDashboardEntries.length}/{WIDGET_REGISTRY.length} widgets
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="neutral">density: {currentSpec.density}</Badge>
                  {a11yMode && <Badge tone="emerald">one-column a11y</Badge>}
                  {isMobile && !a11yMode && <Badge tone="indigo">mobile compact</Badge>}
                </div>
              </div>

              <div
                className={
                  singleColumn
                    ? 'mx-auto flex max-w-3xl flex-col gap-4'
                    : 'grid grid-cols-12 gap-4'
                }
              >
                <AnimatePresence mode="popLayout">
                  {visibleFullDashboardEntries.map((entry) => {
                    const resolvedSize: WidgetSize = a11yMode
                      ? resolveSupportedSize(entry.supportedSizes, 'expanded')
                      : isMobile
                        ? resolveSupportedSize(entry.supportedSizes, 'compact')
                        : signals.accessibility === 'low-vision'
                          ? resolveSupportedSize(entry.supportedSizes, 'expanded')
                          : resolveSupportedSize(entry.supportedSizes, entry.defaultSize);

                    const spanClass = singleColumn
                      ? 'w-full'
                      : WIDGET_SPAN_CLASSES[resolvedSize];

                    return (
                      <motion.div
                        key={entry.id}
                        layout
                        layoutId={`wm-widget-${entry.id}`}
                        initial={{ opacity: 0, scale: 0.96, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.92, y: -8 }}
                        transition={transition}
                        className={spanClass}
                      >
                        <WidgetShell entry={entry} size={resolvedSize} />
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {secondaryEntries.length > 0 && (
                <div className="mt-6 space-y-3 border-t border-white/[0.08] pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-400">
                      Deprioritized ({secondaryEntries.length})
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      Hide once more to remove from view
                    </span>
                  </div>
                  <div className={singleColumn ? 'flex flex-col gap-3' : 'grid grid-cols-12 gap-4'}>
                    <AnimatePresence mode="popLayout">
                      {secondaryEntries.map((entry) => (
                        <motion.div
                          key={entry.id}
                          layout
                          layoutId={`wm-widget-${entry.id}`}
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 0.85, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.92 }}
                          transition={transition}
                          className={singleColumn ? 'w-full' : WIDGET_SPAN_CLASSES.compact}
                        >
                          <WidgetShell
                            entry={entry}
                            size={resolveSupportedSize(entry.supportedSizes, 'compact')}
                          />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}
            </div>
          ) : isMobile ? (
            /* Mobile Signal: One step at a time with Next / Back controls */
            <div className="mx-auto flex max-w-md flex-col gap-4">
              <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#111114] px-3 py-2.5">
                <button
                  type="button"
                  onClick={prevStep}
                  disabled={activeStepIndex <= 0}
                  className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#09090B] px-2.5 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.16] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>

                <div className="text-center">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#A5B4FC] tabular-nums">
                    Step {activeStepIndex + 1} of {Math.max(1, flowEntries.length)}
                  </div>
                  <div className="text-xs font-medium text-zinc-200">
                    {currentSpec.navigation[activeStepIndex] ?? 'Step'}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={nextStep}
                  disabled={activeStepIndex >= flowEntries.length - 1}
                  className="inline-flex items-center gap-1 rounded-md bg-[#6366F1] px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-[#5558E6] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <AnimatePresence mode="wait">
                {flowEntries[activeStepIndex] && (
                  <motion.div
                    key={flowEntries[activeStepIndex].id}
                    layoutId={`wm-widget-${flowEntries[activeStepIndex].id}`}
                    initial={{ opacity: 0, x: reducedMotion ? 0 : 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: reducedMotion ? 0 : -16 }}
                    transition={transition}
                  >
                    <WidgetShell
                      entry={flowEntries[activeStepIndex]}
                      size={resolveSupportedSize(
                        flowEntries[activeStepIndex].supportedSizes,
                        a11yMode || currentSpec.density === 'expanded'
                          ? 'expanded'
                          : 'compact',
                      )}
                      stepBadge={`Step 0${activeStepIndex + 1} · ${
                        currentSpec.navigation[activeStepIndex] ?? 'Active'
                      }`}
                      highlighted
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {secondaryEntries.length > 0 && (
                <div className="space-y-2 border-t border-white/[0.08] pt-3">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Supporting Context ({secondaryEntries.length})
                  </div>
                  <AnimatePresence mode="popLayout">
                    {secondaryEntries.map((entry) => (
                      <motion.div
                        key={entry.id}
                        layout
                        layoutId={`wm-widget-${entry.id}`}
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.92 }}
                        transition={transition}
                      >
                        <WidgetShell
                          entry={entry}
                          size={resolveSupportedSize(entry.supportedSizes, 'compact')}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}

              <NextIntentBar />
            </div>
          ) : (
            /* Desktop & Tablet Morphed Workflow + Secondary Side Rail (or 1-col in A11y Mode) */
            <div>
              <div className={a11yMode ? 'mx-auto flex max-w-3xl flex-col gap-6' : 'grid grid-cols-12 items-start gap-6'}>
                {/* Primary Ordered Step-by-Step Workflow */}
                <div className={a11yMode ? 'w-full space-y-2' : 'col-span-12 space-y-2 xl:col-span-8'}>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                        Guided Workflow
                      </h2>
                      <Badge tone="indigo">{currentSpec.intent}</Badge>
                      <Badge tone={currentSpec.urgency === 'high' ? 'rose' : 'neutral'}>
                        urgency: {currentSpec.urgency}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                      <span>density: {currentSpec.density}</span>
                      {currentSpec.hidden.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded border border-white/[0.06] bg-white/[0.02] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                          <EyeOff className="h-3 w-3" />
                          {currentSpec.hidden.length} hidden
                        </span>
                      )}
                    </div>
                  </div>

                  <AnimatePresence mode="popLayout">
                    {flowEntries.map((entry, idx) => {
                      const isFocused = idx === activeStepIndex;
                      const stepTitle = currentSpec.navigation[idx] ?? `Step ${idx + 1}`;
                      const widgetSize = getFlowWidgetSize(
                        a11yMode ? 'expanded' : currentSpec.density,
                        isFocused,
                        entry.supportedSizes,
                      );
                      const nextStepLabel = currentSpec.navigation[idx + 1];

                      return (
                        <motion.div
                          key={entry.id}
                          layout
                          layoutId={`wm-widget-${entry.id}`}
                          initial={{ opacity: 0, scale: 0.96, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.92, y: -10 }}
                          transition={transition}
                          onClick={() => setActiveStepIndex(idx)}
                          className="cursor-pointer"
                        >
                          <WidgetShell
                            entry={entry}
                            size={widgetSize}
                            stepBadge={`Step 0${idx + 1} · ${stepTitle}`}
                            highlighted={isFocused}
                          />

                          {idx < flowEntries.length - 1 && (
                            <div className="flex items-center justify-center py-2">
                              <div className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111114] px-3 py-1 text-[10px] font-medium text-zinc-400">
                                <ArrowDown className="h-3 w-3 text-[#6366F1]" />
                                <span>
                                  Next: {nextStepLabel ?? `Step 0${idx + 2}`}
                                </span>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {/* Secondary Side Rail */}
                <aside
                  aria-label="Secondary Supporting Widgets"
                  className={a11yMode ? 'w-full space-y-3' : 'col-span-12 space-y-3 xl:col-span-4'}
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Supporting Context
                    </h2>
                    <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                      {secondaryEntries.length} widgets
                    </span>
                  </div>

                  {secondaryEntries.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/[0.08] bg-[#111114]/50 p-4 text-xs text-zinc-500">
                      No secondary widgets active for the current context signals.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      <AnimatePresence mode="popLayout">
                        {secondaryEntries.map((entry) => {
                          const secSize = getSecondaryWidgetSize(
                            a11yMode ? 'expanded' : currentSpec.density,
                            entry.supportedSizes,
                          );
                          return (
                            <motion.div
                              key={entry.id}
                              layout
                              layoutId={`wm-widget-${entry.id}`}
                              initial={{ opacity: 0, scale: 0.95, x: 12 }}
                              animate={{ opacity: 1, scale: 1, x: 0 }}
                              exit={{ opacity: 0, scale: 0.9, x: 12 }}
                              transition={transition}
                            >
                              <WidgetShell entry={entry} size={secSize} />
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  )}
                </aside>
              </div>

              <NextIntentBar />
            </div>
          )}
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
