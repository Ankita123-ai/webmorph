import { WIDGET_REGISTRY } from '../registry/widgetRegistry';
import type { WidgetSize } from '../types/widget';
import { WidgetShell } from './ui/WidgetShell';

interface FullDashboardGridProps {
  sizeOverrides: Record<string, WidgetSize>;
  globalPreset: 'default' | WidgetSize;
  onWidgetSizeChange: (id: string, nextSize: WidgetSize) => void;
}

export function FullDashboardGrid({
  sizeOverrides,
  globalPreset,
  onWidgetSizeChange,
}: FullDashboardGridProps) {
  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-xs text-zinc-400">
          Baseline static grid rendering all{' '}
          <span className="font-mono text-zinc-200">{WIDGET_REGISTRY.length}</span>{' '}
          registered widgets.
        </p>
        <span className="font-mono text-[11px] text-zinc-500">
          8px grid · Indigo / Emerald
        </span>
      </div>

      <section
        aria-label="Full Dashboard Widget Grid"
        className="grid grid-cols-12 gap-4"
      >
        {WIDGET_REGISTRY.map((entry) => {
          const resolvedSize: WidgetSize =
            sizeOverrides[entry.id] ??
            (globalPreset === 'default' ? entry.defaultSize : globalPreset);

          return (
            <WidgetShell
              key={entry.id}
              entry={entry}
              size={resolvedSize}
              onSizeChange={onWidgetSizeChange}
            />
          );
        })}
      </section>
    </main>
  );
}
