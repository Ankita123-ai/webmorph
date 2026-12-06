import { AnimatePresence, motion } from 'framer-motion';
import { ChevronUp, Cpu, Pin, Radio } from 'lucide-react';
import { getWidgetById } from '../registry/widgetRegistry';
import { useMorphStore } from '../store/morphStore';
import { Badge } from './ui/Badge';
import { ProgressBar } from './ui/ProgressBar';

interface WhyThisLayoutPanelProps {
  open: boolean;
  onClose: () => void;
}

const TIER_TONE = {
  flow: 'indigo',
  secondary: 'neutral',
  hidden: 'rose',
} as const;

const PERSONA_LABEL: Record<string, string> = {
  'ops-engineer': 'Ops Engineer',
  executive: 'Executive',
  'support-agent': 'Support Agent',
};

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
          <div className="mx-auto max-w-[1680px] space-y-4 px-4 py-4 sm:px-6">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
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
                  <Badge tone="indigo">
                    persona: {PERSONA_LABEL[signals.role] ?? signals.role}
                  </Badge>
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
                      aria-label="Collapse Why this layout panel"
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
                      <dt className="text-[10px] text-zinc-500">Persona</dt>
                      <dd className="font-mono text-zinc-200">
                        {PERSONA_LABEL[signals.role] ?? signals.role}
                      </dd>
                    </div>
                    <div className="col-span-2 rounded bg-white/[0.03] px-2 py-1">
                      <dt className="text-[10px] text-zinc-500">Screen Space</dt>
                      <dd className="font-mono text-zinc-200">
                        {signals.screenWidth}px · {signals.screenSpace}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>

            {/* Score Breakdown per Widget */}
            <div className="rounded-xl border border-white/[0.07] bg-[#111114] p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Widget Ranking Breakdown
                </span>
                <span className="font-mono text-[10px] text-zinc-500">
                  finalScore = baseWeight + intentMatch + urgencyBoost + userFeedback
                </span>
              </div>

              <div className="max-h-56 overflow-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-[#111114]">
                    <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-zinc-500">
                      <th className="pb-1.5 font-medium">Widget</th>
                      <th className="pb-1.5 font-medium">Tier</th>
                      <th className="pb-1.5 text-right font-medium">Base</th>
                      <th className="pb-1.5 text-right font-medium">Intent</th>
                      <th className="pb-1.5 text-right font-medium">Urgency</th>
                      <th className="pb-1.5 text-right font-medium">Feedback</th>
                      <th className="pb-1.5 text-right font-medium">Final</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {currentSpec.scoreBreakdowns.map((row) => {
                      const title = getWidgetById(row.widgetId)?.title ?? row.widgetId;
                      return (
                        <tr key={row.widgetId} className="hover:bg-white/[0.02]">
                          <td className="py-1.5 pr-2">
                            <div className="flex items-center gap-1.5">
                              <span className="font-medium text-zinc-200">{title}</span>
                              {row.pinned && (
                                <Badge tone="indigo">
                                  <Pin className="h-2.5 w-2.5" />
                                  Pinned
                                </Badge>
                              )}
                            </div>
                          </td>
                          <td className="py-1.5 pr-2">
                            <Badge tone={TIER_TONE[row.tier]}>{row.tier}</Badge>
                          </td>
                          <td className="py-1.5 text-right font-mono text-zinc-400 tabular-nums">
                            {row.baseWeight.toFixed(2)}
                          </td>
                          <td className="py-1.5 text-right font-mono text-zinc-300 tabular-nums">
                            +{row.intentMatch.toFixed(2)}
                          </td>
                          <td className="py-1.5 text-right font-mono text-zinc-300 tabular-nums">
                            +{row.urgencyBoost.toFixed(2)}
                          </td>
                          <td
                            className={`py-1.5 text-right font-mono tabular-nums ${
                              row.userFeedback > 0
                                ? 'text-[#10B981]'
                                : row.userFeedback < 0
                                  ? 'text-rose-400'
                                  : 'text-zinc-500'
                            }`}
                          >
                            {row.userFeedback >= 0 ? '+' : ''}
                            {row.userFeedback.toFixed(2)}
                          </td>
                          <td className="py-1.5 text-right font-mono font-semibold text-zinc-100 tabular-nums">
                            {row.finalScore.toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
