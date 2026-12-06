import { Activity, Layers, RotateCcw } from 'lucide-react';
import type { WidgetSize } from '../types/widget';
import { Badge } from './ui/Badge';

export type LayoutPreset = 'default' | WidgetSize;

interface DashboardHeaderProps {
  totalWidgets: number;
  activePreset: LayoutPreset;
  onPresetChange: (preset: LayoutPreset) => void;
  hasCustomSizes: boolean;
  onResetSizes: () => void;
}

const PRESET_OPTIONS: { value: LayoutPreset; label: string }[] = [
  { value: 'default', label: 'Registry Default' },
  { value: 'compact', label: 'Compact' },
  { value: 'standard', label: 'Standard' },
  { value: 'expanded', label: 'Expanded' },
];

export function DashboardHeader({
  totalWidgets,
  activePreset,
  onPresetChange,
  hasCustomSizes,
  onResetSizes,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#09090B]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#6366F1]/40 bg-[#6366F1]/15 text-[#A5B4FC]">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold tracking-tight text-zinc-100">
                WebMorph
              </h1>
              <Badge tone="indigo">Full Dashboard</Badge>
              <span className="hidden font-mono text-[11px] text-zinc-500 sm:inline">
                {totalWidgets}/{totalWidgets} widgets
              </span>
            </div>
            <p className="text-[11px] text-zinc-500">
              Payments Operations · North America &amp; EU
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#111114] px-2.5 py-1 text-[11px] text-zinc-300 md:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            <Activity className="h-3 w-3 text-[#10B981]" />
            <span className="font-mono tabular-nums">99.94% SLA</span>
          </div>

          <div
            className="flex items-center rounded-lg border border-white/[0.08] bg-[#111114] p-0.5 text-[11px]"
            role="group"
            aria-label="Widget density preset"
          >
            {PRESET_OPTIONS.map((opt) => {
              const active = activePreset === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onPresetChange(opt.value)}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    active
                      ? 'bg-[#6366F1]/20 text-[#A5B4FC]'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {hasCustomSizes && (
            <button
              type="button"
              onClick={onResetSizes}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#111114] px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-white/[0.16] hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
