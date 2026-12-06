import { useState, type FormEvent } from 'react';
import { Terminal } from 'lucide-react';
import type {
  AccessibilityMode,
  DeviceType,
  UrgencyLevel,
  UserRole,
} from '../engine/types';
import { useMorphStore } from '../store/morphStore';
import { Badge } from './ui/Badge';

const SAMPLE_COMMANDS = [
  'Investigate failed transactions and 5xx errors',
  'Review revenue and top merchants',
  'Respond to fraud alerts and 3ds velocity',
  'Process urgent refunds queue',
  'Check ACH settlement and liquidity float',
  'Give me an executive summary',
  'Unrelated fallback test',
];

export function IntentTestConsole() {
  const [command, setCommand] = useState('');
  const currentSpec = useMorphStore((s) => s.currentSpec);
  const signals = useMorphStore((s) => s.signals);
  const history = useMorphStore((s) => s.history);
  const submitIntent = useMorphStore((s) => s.submitIntent);
  const setSignals = useMorphStore((s) => s.setSignals);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submitIntent(command);
  };

  const handleQuickCommand = (text: string) => {
    setCommand(text);
    submitIntent(text);
  };

  return (
    <section
      aria-label="Intent Engine Verification Console"
      className="mx-auto w-full max-w-[1600px] px-4 pt-4 sm:px-6"
    >
      <div className="rounded-xl border border-white/[0.08] bg-[#111114] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[#6366F1]" />
            <span className="text-xs font-semibold tracking-tight text-zinc-100">
              Intent Engine Console (Step 2 Verification)
            </span>
            <Badge tone={currentSpec.intent === 'full_dashboard' ? 'neutral' : 'indigo'}>
              {currentSpec.intent}
            </Badge>
            <Badge tone={currentSpec.confidence >= 0.3 ? 'emerald' : 'amber'}>
              conf {currentSpec.confidence.toFixed(2)}
            </Badge>
          </div>

          <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
            history: {history.length}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            placeholder="Describe what you want to do (e.g. 'investigate failed transactions & 5xx error rate')..."
            className="flex-1 rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#6366F1] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-[#6366F1] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#5558E6]"
          >
            Run detectIntent
          </button>
        </form>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
            <span>Device</span>
            <select
              value={signals.device}
              onChange={(e) => setSignals({ device: e.target.value as DeviceType })}
              className="rounded-md border border-white/[0.08] bg-[#09090B] px-2 py-1.5 text-xs text-zinc-200 focus:border-[#6366F1] focus:outline-none"
            >
              <option value="desktop">desktop</option>
              <option value="tablet">tablet</option>
              <option value="mobile">mobile</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
            <span>Urgency</span>
            <select
              value={signals.urgency}
              onChange={(e) => setSignals({ urgency: e.target.value as UrgencyLevel })}
              className="rounded-md border border-white/[0.08] bg-[#09090B] px-2 py-1.5 text-xs text-zinc-200 focus:border-[#6366F1] focus:outline-none"
            >
              <option value="low">low</option>
              <option value="medium">medium</option>
              <option value="high">high</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
            <span>Accessibility</span>
            <select
              value={signals.accessibility}
              onChange={(e) =>
                setSignals({ accessibility: e.target.value as AccessibilityMode })
              }
              className="rounded-md border border-white/[0.08] bg-[#09090B] px-2 py-1.5 text-xs text-zinc-200 focus:border-[#6366F1] focus:outline-none"
            >
              <option value="none">none</option>
              <option value="low-vision">low-vision</option>
              <option value="reduced-motion">reduced-motion</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[11px] text-zinc-400">
            <span>Role</span>
            <select
              value={signals.role}
              onChange={(e) => setSignals({ role: e.target.value as UserRole })}
              className="rounded-md border border-white/[0.08] bg-[#09090B] px-2 py-1.5 text-xs text-zinc-200 focus:border-[#6366F1] focus:outline-none"
            >
              <option value="ops-engineer">ops-engineer</option>
              <option value="executive">executive</option>
              <option value="support-agent">support-agent</option>
            </select>
          </label>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {SAMPLE_COMMANDS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => handleQuickCommand(sample)}
              className="rounded-md border border-white/[0.07] bg-white/[0.02] px-2 py-1 text-[11px] text-zinc-400 transition-colors hover:border-white/[0.15] hover:text-zinc-200"
            >
              {sample}
            </button>
          ))}
        </div>

        <div className="mt-3 rounded-lg border border-white/[0.08] bg-[#09090B] p-3">
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-zinc-500">
            <span className="font-mono">LayoutSpec JSON</span>
            <span className="font-mono">
              flow({currentSpec.flow.length}) · secondary({currentSpec.secondary.length}) · hidden({currentSpec.hidden.length})
            </span>
          </div>
          <pre className="max-h-72 overflow-auto font-mono text-[11px] leading-relaxed text-[#A5B4FC]">
            {JSON.stringify(currentSpec, null, 2)}
          </pre>
        </div>
      </div>
    </section>
  );
}
