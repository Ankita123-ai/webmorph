import { AnimatePresence, motion } from 'framer-motion';
import { ChevronUp, Cpu, Radio } from 'lucide-react';
import { useMorphStore } from '../store/morphStore';
import { Badge } from './ui/Badge';
import { ProgressBar } from './ui/ProgressBar';

interface WhyThisLayoutPanelProps {
  open: boolean;
  onClose: () => void;
}

export function WhyThisLayoutPanel({ open, onClose }: WhyThisLayoutPanelProps) {
  const currentSpec = useMorphStore((s) => s.currentSpec);
  const signals = useMorphStore((s) => s.signals);
  const reducedMotion = signals.accessibility === 'reduced-motion';

  const confidencePct = Math.round(currentSpec.confidence * 100);

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          aria-label="Why this layout"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.22 }}
          className="overflow-hidden border-b border-white/[0.08] bg-[#0D0D11]"
        >
          <div className="mx-auto grid max-w-[1680px] grid-cols-1 gap-4 px-4 py-4 sm:px-6 lg:grid-cols-12">
            {/* Intent & Confidence */}
            <div className="space-y-2 rounded-xl border border-white/[0.07] bg-[#111114] p-3 lg:col-span-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  <Cpu className="h-3.5 w-3.5 text-[#6366F1]" />
                  Inferred Intent
                </span>
                <Badge tone={currentSpec.intent === 'full_dashboard' ? 'neutral' : 'indigo'}>
                  {currentSpec.intent}
                </Badge>
              </div>
              <div className="text-sm font-medium text-zinc-100">{currentSpec.label}</div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Confidence</span>
                  <span className="font-mono text-zinc-200 tabular-nums">
                    {confidencePct}%
                  </span>
                </div>
                <ProgressBar
                  percent={confidencePct}
                  tone={confidencePct >= 30 ? 'emerald' : 'muted'}
                />
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <Badge tone={currentSpec.urgency === 'high' ? 'rose' : 'neutral'}>
                  urgency: {currentSpec.urgency}
                </Badge>
                <Badge tone="neutral">density: {currentSpec.density}</Badge>
              </div>
            </div>

            {/* Reasons */}
            <div className="space-y-2 rounded-xl border border-white/[0.07] bg-[#111114] p-3 lg:col-span-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Morph Reasoning ({currentSpec.reasons.length})
              </div>
              <ul className="space-y-1 text-xs text-zinc-300">
                {currentSpec.reasons.map((reason, idx) => (
                  <li key={`${reason}-${idx}`} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#10B981]" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Context Signals */}
            <div className="flex flex-col justify-between space-y-2 rounded-xl border border-white/[0.07] bg-[#111114] p-3 lg:col-span-3">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    <Radio className="h-3.5 w-3.5 text-[#10B981]" />
                    Signals Applied
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded p-0.5 text-zinc-500 hover:text-zinc-200"
                    title="Collapse panel"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                </div>
                <dl className="grid grid-cols-2 gap-1.5 text-xs">
                  <div className="rounded bg-white/[0.03] px-2 py-1">
                    <dt className="text-[10px] text-zinc-500">Device</dt>
                    <dd className="font-mono text-zinc-200">{signals.device}</dd>
                  </div>
                  <div className="rounded bg-white/[0.03] px-2 py-1">
                    <dt className="text-[10px] text-zinc-500">Urgency</dt>
                    <dd className="font-mono text-zinc-200">{signals.urgency}</dd>
                  </div>
                  <div className="rounded bg-white/[0.03] px-2 py-1">
                    <dt className="text-[10px] text-zinc-500">Accessibility</dt>
                    <dd className="font-mono text-zinc-200">{signals.accessibility}</dd>
                  </div>
                  <div className="rounded bg-white/[0.03] px-2 py-1">
                    <dt className="text-[10px] text-zinc-500">Role</dt>
                    <dd className="font-mono text-zinc-200">{signals.role}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
