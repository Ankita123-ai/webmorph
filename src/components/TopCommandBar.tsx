import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Accessibility, Command, Layers, RotateCcw, Sparkles } from 'lucide-react';
import type {
  AccessibilityMode,
  DeviceType,
  UrgencyLevel,
  UserRole,
} from '../engine/types';
import { useMorphStore } from '../store/morphStore';
import { Badge } from './ui/Badge';

const EXAMPLE_CHIPS = [
  'Investigate failed transactions',
  'Fraud right now',
  'Executive summary',
  'Process refunds',
  'Check settlement liquidity',
];

export function TopCommandBar() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [paletteOpen, setPaletteOpen] = useState(false);

  const currentSpec = useMorphStore((s) => s.currentSpec);
  const signals = useMorphStore((s) => s.signals);
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const submitIntent = useMorphStore((s) => s.submitIntent);
  const setSignals = useMorphStore((s) => s.setSignals);
  const resetSpec = useMorphStore((s) => s.resetSpec);
  const toggleA11yMode = useMorphStore((s) => s.toggleA11yMode);

  const isMorphed = currentSpec.intent !== 'full_dashboard';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(true);
        inputRef.current?.focus();
        inputRef.current?.select();
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submitIntent(query);
    setPaletteOpen(false);
  };

  const handleChipClick = (chip: string) => {
    setQuery(chip);
    submitIntent(chip);
    setPaletteOpen(false);
  };

  const handleReset = () => {
    setQuery('');
    resetSpec();
    setPaletteOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#09090B]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1680px] flex-col gap-2 px-4 py-2.5 sm:px-6">
        {/* Primary Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#6366F1]/40 bg-[#6366F1]/15 text-[#A5B4FC]">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight text-zinc-100">
                  WebMorph
                </span>
                <Badge tone={isMorphed ? 'indigo' : 'neutral'}>
                  {currentSpec.label}
                </Badge>
                {isMorphed && (
                  <Badge tone="emerald">
                    {Math.round(currentSpec.confidence * 100)}%
                  </Badge>
                )}
              </div>
              <p className="hidden text-[11px] text-zinc-500 sm:block">
                Adaptive Payments Operations
              </p>
            </div>
          </div>

          {/* Inline + Ctrl+K Command Bar */}
          <div className="relative min-w-[260px] flex-1 max-w-2xl">
            <form onSubmit={handleSubmit} className="relative flex items-center">
              <Sparkles className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#6366F1]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onFocus={() => setPaletteOpen(true)}
                onBlur={() => {
                  setTimeout(() => setPaletteOpen(false), 140);
                }}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type an intent (e.g. 'Investigate failed transactions', 'Fraud right now')..."
                className="w-full rounded-lg border border-white/[0.1] bg-[#111114] py-1.5 pl-8 pr-28 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#6366F1] focus:outline-none"
              />
              <div className="absolute right-1.5 flex items-center gap-1.5">
                <kbd className="hidden items-center gap-0.5 rounded border border-white/[0.1] bg-[#09090B] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline-flex">
                  <Command className="h-2.5 w-2.5" />K
                </kbd>
                <button
                  type="submit"
                  className="rounded-md bg-[#6366F1] px-2.5 py-1 text-[11px] font-medium text-white transition-colors hover:bg-[#5558E6]"
                >
                  Morph
                </button>
              </div>
            </form>

            {paletteOpen && (
              <div className="absolute left-0 right-0 top-full z-40 mt-1.5 rounded-xl border border-white/[0.12] bg-[#111114] p-2 shadow-2xl">
                <div className="mb-1.5 px-2 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                  Suggested Intents
                </div>
                <div className="flex flex-col gap-0.5">
                  {EXAMPLE_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleChipClick(chip);
                      }}
                      className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-zinc-300 transition-colors hover:bg-[#6366F1]/15 hover:text-white"
                    >
                      <span>{chip}</span>
                      <span className="font-mono text-[10px] text-zinc-500">Enter ↵</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Actions: Prominent Accessibility Mode + Full Dashboard Reset */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleA11yMode}
              aria-pressed={a11yMode}
              title="Large text, high contrast, single-column layout, instant transitions"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                a11yMode
                  ? 'border-[#10B981] bg-[#10B981]/20 text-white'
                  : 'border-white/[0.1] bg-[#111114] text-zinc-200 hover:border-white/[0.2]'
              }`}
            >
              <Accessibility className="h-3.5 w-3.5" />
              <span>Accessibility Mode</span>
              {a11yMode && <span className="font-mono text-[10px] text-[#6EE7B7]">ON</span>}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                isMorphed
                  ? 'border-[#6366F1]/40 bg-[#6366F1]/12 text-[#A5B4FC] hover:bg-[#6366F1]/20'
                  : 'border-white/[0.08] bg-[#111114] text-zinc-300 hover:border-white/[0.16]'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Full Dashboard
            </button>
          </div>
        </div>

        {/* Secondary Row: Example Chips + Quick Signal Selectors */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.05] pt-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
              Try:
            </span>
            {EXAMPLE_CHIPS.slice(0, 3).map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleChipClick(chip)}
                className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] text-zinc-300 transition-colors hover:border-[#6366F1]/40 hover:bg-[#6366F1]/10 hover:text-white"
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <label className="flex items-center gap-1 text-zinc-500">
              <span>Device</span>
              <select
                aria-label="Device signal"
                value={signals.device}
                onChange={(e) => setSignals({ device: e.target.value as DeviceType })}
                className="rounded border border-white/[0.08] bg-[#111114] px-1.5 py-0.5 text-[11px] text-zinc-200"
              >
                <option value="desktop">desktop</option>
                <option value="tablet">tablet</option>
                <option value="mobile">mobile</option>
              </select>
            </label>

            <label className="flex items-center gap-1 text-zinc-500">
              <span>Urgency</span>
              <select
                aria-label="Urgency signal"
                value={signals.urgency}
                onChange={(e) => setSignals({ urgency: e.target.value as UrgencyLevel })}
                className="rounded border border-white/[0.08] bg-[#111114] px-1.5 py-0.5 text-[11px] text-zinc-200"
              >
                <option value="low">low</option>
                <option value="medium">medium</option>
                <option value="high">high</option>
              </select>
            </label>

            <label className="flex items-center gap-1 text-zinc-500">
              <span>A11y</span>
              <select
                aria-label="Accessibility signal"
                value={signals.accessibility}
                onChange={(e) =>
                  setSignals({ accessibility: e.target.value as AccessibilityMode })
                }
                className="rounded border border-white/[0.08] bg-[#111114] px-1.5 py-0.5 text-[11px] text-zinc-200"
              >
                <option value="none">none</option>
                <option value="low-vision">low-vision</option>
                <option value="reduced-motion">reduced-motion</option>
              </select>
            </label>

            <label className="flex items-center gap-1 text-zinc-500">
              <span>Role</span>
              <select
                aria-label="Role signal"
                value={signals.role}
                onChange={(e) => setSignals({ role: e.target.value as UserRole })}
                className="rounded border border-white/[0.08] bg-[#111114] px-1.5 py-0.5 text-[11px] text-zinc-200"
              >
                <option value="ops-engineer">ops-engineer</option>
                <option value="executive">executive</option>
                <option value="support-agent">support-agent</option>
              </select>
            </label>
          </div>
        </div>
      </div>
    </header>
  );
}
