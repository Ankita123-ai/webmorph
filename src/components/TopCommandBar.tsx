import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Accessibility,
  Command,
  HelpCircle,
  Keyboard,
  Layers,
  Mic,
  MicOff,
  Moon,
  Play,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Sun,
  UserCheck,
} from 'lucide-react';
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
];

const PERSONAS: { id: UserRole; label: string }[] = [
  { id: 'ops-engineer', label: 'Ops Engineer' },
  { id: 'executive', label: 'Executive' },
  { id: 'support-agent', label: 'Support Agent' },
];

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

interface TopCommandBarProps {
  onOpenPalette: () => void;
  onReplayTour: () => void;
  onOpenShortcuts: () => void;
  demoActive: boolean;
  onStartDemo: () => void;
}

export function TopCommandBar({
  onOpenPalette,
  onReplayTour,
  onOpenShortcuts,
  demoActive,
  onStartDemo,
}: TopCommandBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const helpMenuRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    if (!helpOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (helpMenuRef.current && !helpMenuRef.current.contains(e.target as Node)) {
        setHelpOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHelpOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [helpOpen]);

  const currentSpec = useMorphStore((s) => s.currentSpec);
  const signals = useMorphStore((s) => s.signals);
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const theme = useMorphStore((s) => s.theme);
  const inferenceSource = useMorphStore((s) => s.inferenceSource);
  const commandInputDraft = useMorphStore((s) => s.commandInputDraft);
  const setCommandInputDraft = useMorphStore((s) => s.setCommandInputDraft);
  const submitIntent = useMorphStore((s) => s.submitIntent);
  const setSignals = useMorphStore((s) => s.setSignals);
  const resetSpec = useMorphStore((s) => s.resetSpec);
  const toggleA11yMode = useMorphStore((s) => s.toggleA11yMode);
  const toggleTheme = useMorphStore((s) => s.toggleTheme);
  const addToast = useMorphStore((s) => s.addToast);

  const isMorphed = currentSpec.intent !== 'full_dashboard';

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submitIntent(commandInputDraft);
  };

  const handleChipClick = (chip: string) => {
    setCommandInputDraft(chip);
    submitIntent(chip);
  };

  const handleReset = () => {
    setCommandInputDraft('');
    resetSpec();
  };

  const handleVoiceInput = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const RecognitionCtor = getSpeechRecognitionCtor();
    if (!RecognitionCtor) {
      addToast(
        'Voice input is not supported in this browser — type or press Ctrl+K',
        'warning',
      );
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript ?? '';
        setListening(false);
        if (transcript.trim()) {
          setCommandInputDraft(transcript);
          submitIntent(transcript);
        }
      };

      recognition.onerror = () => {
        setListening(false);
        addToast('Voice recognition could not capture audio', 'warning');
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
      setListening(true);
      addToast('Listening for voice command...', 'accent');
      recognition.start();
    } catch {
      setListening(false);
      addToast('Voice input could not be started in this browser', 'warning');
    }
  };

  return (
    <header
      className="wm-accent-transition sticky top-0 z-30 overflow-visible border-b backdrop-blur-md"
      style={{
        borderColor: 'var(--border)',
        backgroundColor:
          theme === 'light'
            ? 'rgba(255, 255, 255, 0.88)'
            : 'rgba(11, 13, 18, 0.88)',
      }}
    >
      {/* Ambient radial glow tied to current intent --accent */}
      <div
        aria-hidden="true"
        className="wm-accent-transition pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(60% 130% at 50% -10%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 72%)',
        }}
      />

      <div className="mx-auto flex max-w-[1680px] flex-col gap-2 px-3 py-2.5 sm:px-6">
        {/* Primary Row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <div
              className="wm-accent-transition flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border"
              style={{
                borderColor: 'color-mix(in srgb, var(--accent) 45%, transparent)',
                backgroundColor: 'color-mix(in srgb, var(--accent) 16%, transparent)',
                color: 'var(--accent)',
              }}
            >
              <Layers className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-sm font-semibold tracking-tight text-[var(--text)]">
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
                <Badge
                  tone={inferenceSource === 'ai' ? 'emerald' : 'neutral'}
                  className="ml-0.5"
                >
                  {inferenceSource === 'ai' ? 'AI' : 'Rules (offline)'}
                </Badge>
              </div>
              <p className="hidden text-[11px] text-[var(--muted)] sm:block">
                Adaptive Payments Operations
              </p>
            </div>
          </div>

          {/* Inline Command Bar + Voice Mic + Ctrl+K Palette Trigger */}
          <div
            data-tour="command-bar"
            className="relative order-3 w-full min-w-0 sm:order-2 sm:min-w-[240px] sm:flex-1 sm:max-w-2xl"
          >
            <form onSubmit={handleSubmit} className="relative flex items-center">
              <Sparkles
                className="wm-accent-transition pointer-events-none absolute left-3 h-3.5 w-3.5"
                style={{ color: 'var(--accent)' }}
              />
              <input
                ref={inputRef}
                type="text"
                value={commandInputDraft}
                onChange={(e) => setCommandInputDraft(e.target.value)}
                aria-label="Describe operational intent"
                placeholder="Type or speak an intent (e.g. 'Investigate failed transactions')..."
                className="w-full rounded-[8px] border bg-[var(--surface)] py-1.5 pl-8 pr-28 text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none sm:pr-36"
                style={{ borderColor: 'var(--border)' }}
              />
              <div className="absolute right-1.5 flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  aria-label={listening ? 'Stop voice input' : 'Start voice input'}
                  title={listening ? 'Stop listening' : 'Voice command (Web Speech API)'}
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-[6px] border transition-colors ${
                    listening
                      ? 'animate-pulse border-rose-500/60 bg-rose-500/20 text-rose-400'
                      : 'text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                  style={
                    !listening
                      ? {
                          borderColor: 'var(--border)',
                          backgroundColor: 'var(--bg)',
                        }
                      : undefined
                  }
                >
                  {listening ? (
                    <MicOff className="h-3 w-3" />
                  ) : (
                    <Mic className="h-3 w-3" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={onOpenPalette}
                  aria-label="Open command palette (Ctrl+K)"
                  title="Open Command Palette (Ctrl+K)"
                  className="hidden items-center gap-0.5 rounded-[6px] border px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)] hover:text-[var(--text)] sm:inline-flex"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--bg)',
                  }}
                >
                  <Command className="h-2.5 w-2.5" />K
                </button>
                <button
                  type="submit"
                  aria-label="Morph layout from intent"
                  title="Morph dashboard"
                  className="wm-accent-transition rounded-[6px] px-2.5 py-1 text-[11px] font-medium text-white shadow-sm hover:opacity-90"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  Morph
                </button>
              </div>
            </form>
          </div>

          {/* Right Actions: Demo + Theme + Help + Accessibility + Full Dashboard */}
          <div className="order-2 flex items-center gap-1.5 sm:order-3">
            <button
              type="button"
              onClick={onStartDemo}
              disabled={demoActive}
              aria-label="Start Presenter Demo"
              title="Auto-play scripted Presenter Mode demo"
              className="wm-accent-transition inline-flex h-8 items-center gap-1 rounded-[8px] border bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-50"
              style={{ borderColor: 'var(--border)' }}
            >
              <Play className="h-3 w-3" style={{ color: 'var(--accent)' }} />
              <span>Demo</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-[var(--border-strong)]"
              style={{ borderColor: 'var(--border)' }}
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>

            {/* Help Menu (Replay Tour + Shortcuts) */}
            <div ref={helpMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setHelpOpen((prev) => !prev)}
                aria-expanded={helpOpen}
                aria-label="Help menu"
                title="Help, guided tour & keyboard shortcuts (?)"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-[var(--border-strong)]"
                style={{ borderColor: 'var(--border)' }}
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>

              {helpOpen && (
                <div
                  className="absolute right-0 top-full z-40 mt-1.5 w-52 rounded-[10px] border p-1.5 shadow-xl"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--surface)',
                    boxShadow: 'var(--shadow-elevated)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setHelpOpen(false);
                      onReplayTour();
                    }}
                    className="flex w-full items-center gap-2 rounded-[6px] px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-white/[0.06]"
                  >
                    <PlayCircle className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    Replay tour
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHelpOpen(false);
                      onOpenShortcuts();
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-white/[0.06]"
                  >
                    <span className="flex items-center gap-2">
                      <Keyboard className="h-3.5 w-3.5 text-[var(--muted)]" />
                      Keyboard shortcuts
                    </span>
                    <kbd className="font-mono text-[10px] text-[var(--muted)]">?</kbd>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHelpOpen(false);
                      onOpenPalette();
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5 text-left text-xs text-[var(--text)] hover:bg-white/[0.06]"
                  >
                    <span className="flex items-center gap-2">
                      <Command className="h-3.5 w-3.5 text-[var(--muted)]" />
                      Command palette
                    </span>
                    <kbd className="font-mono text-[10px] text-[var(--muted)]">Ctrl+K</kbd>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleA11yMode}
              aria-pressed={a11yMode}
              aria-label="Toggle Accessibility Mode"
              title="Large text, high contrast, single-column layout, instant transitions"
              className={`inline-flex h-8 items-center gap-1.5 rounded-[8px] border px-2.5 text-xs font-medium transition-colors ${
                a11yMode
                  ? 'border-[#10B981] bg-[#10B981]/20 text-[var(--text)]'
                  : 'bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border-strong)]'
              }`}
              style={!a11yMode ? { borderColor: 'var(--border)' } : undefined}
            >
              <Accessibility className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Accessibility</span>
              {a11yMode && (
                <span className="font-mono text-[10px] text-[#10B981]">ON</span>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset to Full Dashboard"
              title="Reset to 20-widget Full Dashboard"
              className="wm-accent-transition inline-flex h-8 items-center gap-1.5 rounded-[8px] border bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text)] hover:border-[var(--border-strong)]"
              style={
                isMorphed
                  ? {
                      borderColor: 'color-mix(in srgb, var(--accent) 50%, transparent)',
                      backgroundColor: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                    }
                  : { borderColor: 'var(--border)' }
              }
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Full Dashboard</span>
            </button>
          </div>
        </div>

        {/* Secondary Row: Example Chips + Polished Persona Switcher + Quick Signals */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t pt-2"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[10px] font-medium uppercase tracking-wider text-[var(--muted)]">
              Try:
            </span>
            {EXAMPLE_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleChipClick(chip)}
                className="rounded-[8px] border bg-[var(--surface)] px-2 py-0.5 text-[11px] text-[var(--text)] transition-colors hover:border-[var(--accent)]"
                style={{ borderColor: 'var(--border)' }}
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            {/* Polished Persona Switcher */}
            <div
              role="group"
              aria-label="Persona switcher"
              className="flex items-center rounded-[8px] border bg-[var(--surface)] p-0.5"
              style={{ borderColor: 'var(--border)' }}
            >
              <span className="hidden items-center gap-1 px-1.5 text-[10px] text-[var(--muted)] md:inline-flex">
                <UserCheck className="h-3 w-3" />
                Persona
              </span>
              {PERSONAS.map((persona) => {
                const active = signals.role === persona.id;
                return (
                  <button
                    key={persona.id}
                    type="button"
                    onClick={() => {
                      setSignals({ role: persona.id });
                      addToast(`Persona switched to ${persona.label}`, 'accent');
                    }}
                    aria-pressed={active}
                    title={`Switch persona to ${persona.label}`}
                    className="wm-accent-transition rounded-[6px] px-2 py-0.5 text-[11px] font-medium"
                    style={
                      active
                        ? {
                            backgroundColor:
                              'color-mix(in srgb, var(--accent) 20%, transparent)',
                            color: 'var(--accent)',
                          }
                        : { color: 'var(--muted)' }
                    }
                  >
                    {persona.label}
                  </button>
                );
              })}
            </div>

            <label className="flex items-center gap-1 text-[var(--muted)]">
              <span>Device</span>
              <select
                aria-label="Device signal"
                value={signals.device}
                onChange={(e) => setSignals({ device: e.target.value as DeviceType })}
                className="rounded-[6px] border bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text)]"
                style={{ borderColor: 'var(--border)' }}
              >
                <option value="desktop">desktop</option>
                <option value="tablet">tablet</option>
                <option value="mobile">mobile</option>
              </select>
            </label>

            <label className="flex items-center gap-1 text-[var(--muted)]">
              <span>Urgency</span>
              <select
                aria-label="Urgency signal"
                value={signals.urgency}
                onChange={(e) => setSignals({ urgency: e.target.value as UrgencyLevel })}
                className="rounded-[6px] border bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text)]"
                style={{ borderColor: 'var(--border)' }}
              >
                <option value="low">low</option>
                <option value="medium">medium</option>
                <option value="high">high</option>
              </select>
            </label>

            <label className="flex items-center gap-1 text-[var(--muted)]">
              <span>A11y</span>
              <select
                aria-label="Accessibility signal"
                value={signals.accessibility}
                onChange={(e) =>
                  setSignals({ accessibility: e.target.value as AccessibilityMode })
                }
                className="rounded-[6px] border bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text)]"
                style={{ borderColor: 'var(--border)' }}
              >
                <option value="none">none</option>
                <option value="low-vision">low-vision</option>
                <option value="reduced-motion">reduced-motion</option>
              </select>
            </label>
          </div>
        </div>
      </div>
    </header>
  );
}
