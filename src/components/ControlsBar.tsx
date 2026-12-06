import { Braces, HelpCircle, Zap } from 'lucide-react';
import { useMorphStore } from '../store/morphStore';
import { Badge } from './ui/Badge';

interface ControlsBarProps {
  whyOpen: boolean;
  onToggleWhy: () => void;
  devOpen: boolean;
  onToggleDev: () => void;
}

export function ControlsBar({
  whyOpen,
  onToggleWhy,
  devOpen,
  onToggleDev,
}: ControlsBarProps) {
  const currentSpec = useMorphStore((s) => s.currentSpec);
  const actionFeedback = useMorphStore((s) => s.actionFeedback);
  const triggerControl = useMorphStore((s) => s.triggerControl);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0C0C0F] px-4 py-2 sm:px-6">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
          <Zap className="h-3 w-3 text-[#10B981]" />
          Controls
        </span>
        {currentSpec.controls.map((control) => (
          <button
            key={control}
            type="button"
            onClick={() => triggerControl(control)}
            className="rounded-md border border-white/[0.09] bg-[#141418] px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition-colors hover:border-[#6366F1]/50 hover:bg-[#6366F1]/12 hover:text-white"
          >
            {control}
          </button>
        ))}

        {actionFeedback && (
          <Badge tone="emerald" className="ml-1">
            {actionFeedback}
          </Badge>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleWhy}
          aria-expanded={whyOpen}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            whyOpen
              ? 'border-[#6366F1]/50 bg-[#6366F1]/15 text-[#A5B4FC]'
              : 'border-white/[0.08] bg-[#111114] text-zinc-300 hover:border-white/[0.16]'
          }`}
        >
          <HelpCircle className="h-3.5 w-3.5" />
          Why this layout?
        </button>

        <button
          type="button"
          onClick={onToggleDev}
          aria-expanded={devOpen}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            devOpen
              ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#6EE7B7]'
              : 'border-white/[0.08] bg-[#111114] text-zinc-300 hover:border-white/[0.16]'
          }`}
        >
          <Braces className="h-3.5 w-3.5" />
          Developer
        </button>
      </div>
    </div>
  );
}
