import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Accessibility,
  BarChart3,
  Braces,
  ChevronDown,
  Columns2,
  Command,
  Eye,
  FlaskConical,
  Focus,
  GitCompareArrows,
  HelpCircle,
  History,
  Keyboard,
  Layers,
  Link2,
  Lock,
  Menu,
  Mic,
  MicOff,
  Moon,
  MoreHorizontal,
  Play,
  PlayCircle,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  ThumbsDown,
  ThumbsUp,
  Unlock,
} from 'lucide-react';
import { getClickComparison } from '../engine/intentMetadata';
import type { UserRole } from '../engine/types';
import { useExplainabilityStore } from '../store/explainabilityStore';
import {
  useContextExtensionStore,
  type SpeechLocale,
} from '../store/contextExtensionStore';
import { useFeedbackStore } from '../store/feedbackStore';
import { buildShareUrl, useMorphStore } from '../store/morphStore';
import type { RightDrawerTab } from './RightDrawer';
import { Badge } from './ui/Badge';

const PERSONAS: { id: UserRole; short: string; label: string }[] = [
  { id: 'ops-engineer', short: 'Ops', label: 'Ops Engineer' },
  { id: 'executive', short: 'Exec', label: 'Executive' },
  { id: 'support-agent', short: 'Support', label: 'Support Agent' },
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
  drawerOpen: boolean;
  drawerTab: RightDrawerTab;
  onOpenDrawerTab: (tab: RightDrawerTab) => void;
  focusMode: boolean;
  onToggleFocusMode: () => void;
}

export function TopCommandBar({
  onOpenPalette,
  onReplayTour,
  onOpenShortcuts,
  demoActive,
  onStartDemo,
  drawerOpen,
  drawerTab,
  onOpenDrawerTab,
  focusMode,
  onToggleFocusMode,
}: TopCommandBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const panelsMenuRef = useRef<HTMLDivElement>(null);
  const clicksPopoverRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const [panelsMenuOpen, setPanelsMenuOpen] = useState(false);
  const [clicksPopoverOpen, setClicksPopoverOpen] = useState(false);
  const [listening, setListening] = useState(false);

  const currentSpec = useMorphStore((s) => s.currentSpec);
  const signals = useMorphStore((s) => s.signals);
  const lastInput = useMorphStore((s) => s.lastInput);
  const a11yMode = useMorphStore((s) => s.a11yMode);
  const theme = useMorphStore((s) => s.theme);
  const compareMode = useMorphStore((s) => s.compareMode);
  const sessionClicksSaved = useMorphStore((s) => s.sessionClicksSaved);
  const inferenceSource = useMorphStore((s) => s.inferenceSource);
  const commandInputDraft = useMorphStore((s) => s.commandInputDraft);

  const setCommandInputDraft = useMorphStore((s) => s.setCommandInputDraft);
  const submitIntent = useMorphStore((s) => s.submitIntent);
  const setSignals = useMorphStore((s) => s.setSignals);
  const resetSpec = useMorphStore((s) => s.resetSpec);
  const toggleA11yMode = useMorphStore((s) => s.toggleA11yMode);
  const toggleTheme = useMorphStore((s) => s.toggleTheme);
  const toggleCompareMode = useMorphStore((s) => s.toggleCompareMode);
  const recomputeWithFeedback = useMorphStore((s) => s.recomputeWithFeedback);
  const addToast = useMorphStore((s) => s.addToast);

  const layoutVote = useFeedbackStore((s) => s.layoutVotes[currentSpec.intent]);
  const voteLayout = useFeedbackStore((s) => s.voteLayout);
  const resetLearning = useFeedbackStore((s) => s.resetLearning);
  const layoutLocked = useExplainabilityStore((s) => s.layoutLocked);
  const toggleLayoutLock = useExplainabilityStore((s) => s.toggleLayoutLock);
  const speechLocale = useContextExtensionStore((s) => s.speechLocale);
  const setSpeechLocale = useContextExtensionStore((s) => s.setSpeechLocale);

  const isMorphed = currentSpec.intent !== 'full_dashboard';
  const comparison = getClickComparison(currentSpec.intent);
  const confidencePct = Math.round(currentSpec.confidence * 100);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (
        panelsMenuOpen &&
        panelsMenuRef.current &&
        !panelsMenuRef.current.contains(e.target as Node)
      ) {
        setPanelsMenuOpen(false);
      }
      if (
        clicksPopoverOpen &&
        clicksPopoverRef.current &&
        !clicksPopoverRef.current.contains(e.target as Node)
      ) {
        setClicksPopoverOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPanelsMenuOpen(false);
        setClicksPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [panelsMenuOpen, clicksPopoverOpen]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submitIntent(commandInputDraft);
  };

  const handleReset = () => {
    setCommandInputDraft('');
    resetSpec();
    setPanelsMenuOpen(false);
  };

  const handleCopyShareLink = async () => {
    const shareUrl = buildShareUrl(currentSpec, lastInput, signals);
    try {
      window.history.replaceState(null, '', shareUrl);
    } catch {
      // Ignore history errors
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      addToast('Shareable layout link copied to clipboard', 'success');
    } catch {
      addToast('URL updated with current intent & signals', 'accent');
    }
    setPanelsMenuOpen(false);
  };

  const handleVote = (vote: 'up' | 'down') => {
    voteLayout(
      currentSpec.intent,
      currentSpec.label,
      vote,
      currentSpec.flow,
      currentSpec.secondary,
    );
    recomputeWithFeedback();
    addToast(
      vote === 'up' ? 'Boosted layout weights' : 'Penalized layout weights',
      vote === 'up' ? 'success' : 'warning',
    );
  };

  const handleResetLearning = () => {
    resetLearning();
    recomputeWithFeedback();
    addToast('Learning weights reset', 'neutral');
    setPanelsMenuOpen(false);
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
      recognition.lang = speechLocale;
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
      recognition.onend = () => setListening(false);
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
      className="wm-accent-transition sticky top-0 z-30 h-14 border-b backdrop-blur-md sm:h-16"
      style={{
        borderColor: 'var(--border)',
        backgroundColor:
          theme === 'light'
            ? 'rgba(255, 255, 255, 0.90)'
            : 'rgba(11, 13, 18, 0.90)',
      }}
    >
      {/* Ambient radial glow tied to current intent --accent */}
      <div
        aria-hidden="true"
        className="wm-accent-transition pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(60% 140% at 50% -15%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 72%)',
        }}
      />

      <div className="mx-auto flex h-full max-w-[1680px] items-center justify-between gap-2 px-3 sm:px-5">
        {/* Left: Logo + Intent Badge + AI/Rules */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset to Full Dashboard"
            title="WebMorph — Click to reset to Full Dashboard"
            className="wm-accent-transition flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border"
            style={{
              borderColor: 'color-mix(in srgb, var(--accent) 45%, transparent)',
              backgroundColor: 'color-mix(in srgb, var(--accent) 16%, transparent)',
              color: 'var(--accent)',
            }}
          >
            <Layers className="h-4 w-4" />
          </button>

          <div className="hidden items-center gap-1.5 md:flex">
            <span className="text-sm font-semibold tracking-tight text-[var(--text)]">
              WebMorph
            </span>
            <Badge tone={isMorphed ? 'indigo' : 'neutral'}>
              {currentSpec.label}
            </Badge>
            <Badge tone={inferenceSource === 'ai' ? 'emerald' : 'neutral'}>
              {inferenceSource === 'ai' ? 'AI' : 'Rules (offline)'}
            </Badge>
          </div>
        </div>

        {/* Center: Slim Command Bar (with Mic) */}
        <div data-tour="command-bar" className="min-w-0 flex-1 max-w-md xl:max-w-lg">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Sparkles
              className="wm-accent-transition pointer-events-none absolute left-2.5 h-3.5 w-3.5"
              style={{ color: 'var(--accent)' }}
            />
            <input
              ref={inputRef}
              type="text"
              value={commandInputDraft}
              onChange={(e) => setCommandInputDraft(e.target.value)}
              aria-label="Describe operational intent"
              placeholder="Morph layout (e.g. 'failed transactions')..."
              className="w-full rounded-[8px] border bg-[var(--surface)] py-1.5 pl-8 pr-36 text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none sm:pr-44"
              style={{ borderColor: 'var(--border)' }}
            />
            <div className="absolute right-1 flex items-center gap-1">
              <select
                aria-label="Speech recognition language"
                title="Voice language (en-IN, hi-IN, kn-IN)"
                value={speechLocale}
                onChange={(e) => setSpeechLocale(e.target.value as SpeechLocale)}
                className="h-6 rounded-[6px] border bg-[var(--bg)] px-1 font-mono text-[10px] text-[var(--muted)] focus:outline-none"
                style={{ borderColor: 'var(--border)' }}
              >
                <option value="en-IN">en-IN</option>
                <option value="hi-IN">hi-IN</option>
                <option value="kn-IN">kn-IN</option>
              </select>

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
                className="wm-accent-transition rounded-[6px] px-2 py-1 text-[11px] font-medium text-white hover:opacity-90"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Morph
              </button>
            </div>
          </form>
        </div>

        {/* Inline Metric Pills (Desktop xl+) */}
        <div className="hidden shrink-0 items-center gap-1.5 xl:flex">
          <Badge tone="neutral">Hidden {currentSpec.hidden.length}/20</Badge>

          {/* Clicks Saved Pill with Expandable Comparison Popover */}
          <div ref={clicksPopoverRef} className="relative">
            <button
              type="button"
              onClick={() => setClicksPopoverOpen((prev) => !prev)}
              aria-expanded={clicksPopoverOpen}
              aria-label="Inspect clicks saved comparison"
              title="Click to compare Static vs WebMorph click paths"
              className="inline-flex items-center gap-1 rounded-[6px] border border-[#10B981]/30 bg-[#10B981]/12 px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#10B981] tabular-nums hover:bg-[#10B981]/20"
            >
              <span>Saved {sessionClicksSaved}</span>
              <ChevronDown className="h-3 w-3" />
            </button>

            {clicksPopoverOpen && (
              <div
                className="absolute right-0 top-full z-40 mt-2 w-96 rounded-[12px] border p-3 shadow-2xl"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--surface)',
                  boxShadow: 'var(--shadow-elevated)',
                }}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text)]">
                    Clicks Saved Breakdown
                  </span>
                  <Badge tone="emerald">{sessionClicksSaved} session total</Badge>
                </div>

                {isMorphed ? (
                  <div className="space-y-2.5 text-[11px]">
                    <div
                      className="rounded-[8px] border px-2.5 py-1.5 font-mono text-[var(--text)]"
                      style={{
                        borderColor: 'var(--border)',
                        backgroundColor: 'var(--bg)',
                      }}
                    >
                      Static: {comparison.staticClicks} clicks / WebMorph:{' '}
                      {comparison.webmorphClicks} clicks,{' '}
                      <span className="font-semibold text-[#10B981]">
                        {comparison.pctFaster}% faster
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <div className="mb-1 font-semibold text-rose-400">
                          Static ({comparison.staticClicks})
                        </div>
                        <ol className="max-h-40 space-y-0.5 overflow-auto text-[10px] text-[var(--muted)]">
                          {comparison.staticSteps.map((s, i) => (
                            <li key={s}>
                              {i + 1}. {s}
                            </li>
                          ))}
                        </ol>
                      </div>
                      <div>
                        <div className="mb-1 font-semibold text-[#10B981]">
                          WebMorph ({comparison.webmorphClicks})
                        </div>
                        <ol className="space-y-0.5 text-[10px] text-[var(--text)]">
                          {comparison.webmorphSteps.map((s, i) => (
                            <li key={s}>
                              {i + 1}. {s}
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--muted)]">
                    Morph into an intent to compare static multi-menu navigation against
                    WebMorph&apos;s direct workflow.
                  </p>
                )}
              </div>
            )}
          </div>

          <Badge tone={confidencePct >= 30 ? 'indigo' : 'neutral'}>
            Conf {confidencePct}%
          </Badge>
        </div>

        {/* Right Controls: Persona + Demo + Theme/A11y + Panels Menu */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Compact Segmented Persona Switcher (md+) */}
          <div
            role="group"
            aria-label="Persona switcher"
            className="hidden items-center rounded-[8px] border bg-[var(--surface)] p-0.5 md:flex"
            style={{ borderColor: 'var(--border)' }}
          >
            {PERSONAS.map((p) => {
              const active = signals.role === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSignals({ role: p.id });
                    addToast(`Persona: ${p.label}`, 'accent');
                  }}
                  aria-pressed={active}
                  title={`Switch persona to ${p.label}`}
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
                  {p.short}
                </button>
              );
            })}
          </div>

          {/* Demo button (md+) */}
          <button
            type="button"
            onClick={onStartDemo}
            disabled={demoActive}
            aria-label="Start Presenter Demo"
            title="Auto-play scripted Presenter Demo"
            className="hidden h-8 items-center gap-1 rounded-[8px] border bg-[var(--surface)] px-2 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-50 md:inline-flex"
            style={{ borderColor: 'var(--border)' }}
          >
            <Play className="h-3 w-3" style={{ color: 'var(--accent)' }} />
            <span className="hidden lg:inline">Demo</span>
          </button>

          {/* Theme & Accessibility Toggles (md+) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
            className="hidden h-8 w-8 items-center justify-center rounded-[8px] border bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border-strong)] md:inline-flex"
            style={{ borderColor: 'var(--border)' }}
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleA11yMode}
            aria-pressed={a11yMode}
            aria-label="Toggle Accessibility Mode"
            title="Accessibility Mode (large text, high contrast, 1-column)"
            className={`hidden h-8 w-8 items-center justify-center rounded-[8px] border transition-colors md:inline-flex ${
              a11yMode
                ? 'border-[#10B981] bg-[#10B981]/20 text-[#10B981]'
                : 'bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border-strong)]'
            }`}
            style={!a11yMode ? { borderColor: 'var(--border)' } : undefined}
          >
            <Accessibility className="h-3.5 w-3.5" />
          </button>

          {/* Visible Lock Layout toggle */}
          <button
            type="button"
            onClick={toggleLayoutLock}
            aria-pressed={layoutLocked}
            aria-label={layoutLocked ? 'Unlock layout' : 'Lock layout'}
            title={
              layoutLocked
                ? 'Layout locked (automatic morphs & suggestions paused)'
                : 'Lock layout (pause automatic morphs & suggestions)'
            }
            className={`hidden h-8 items-center gap-1 rounded-[8px] border px-2 text-xs font-medium transition-colors md:inline-flex ${
              layoutLocked
                ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                : 'bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border-strong)]'
            }`}
            style={!layoutLocked ? { borderColor: 'var(--border)' } : undefined}
          >
            {layoutLocked ? (
              <Lock className="h-3.5 w-3.5" />
            ) : (
              <Unlock className="h-3.5 w-3.5" />
            )}
            {layoutLocked && <span className="text-[11px]">Locked</span>}
          </button>

          {/* Focus Mode indicator when active */}
          {focusMode && (
            <button
              type="button"
              onClick={onToggleFocusMode}
              aria-label="Exit Focus Mode"
              title="Exit Focus Mode (F)"
              className="hidden h-8 items-center gap-1 rounded-[8px] border border-[#10B981]/50 bg-[#10B981]/15 px-2 text-[11px] font-medium text-[#10B981] md:inline-flex"
            >
              <Focus className="h-3 w-3" />
              Exit Focus
            </button>
          )}

          {/* Unified Panels + Overflow Menu */}
          <div ref={panelsMenuRef} className="relative" data-tour="panels-menu">
            <button
              type="button"
              data-tour="signals-toggle"
              onClick={() => setPanelsMenuOpen((prev) => !prev)}
              aria-expanded={panelsMenuOpen}
              aria-label="Open Panels and Actions menu"
              title="Panels, Compare, Share, Focus Mode & Help"
              className="wm-accent-transition inline-flex h-8 items-center gap-1.5 rounded-[8px] border bg-[var(--surface)] px-2.5 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
              style={
                drawerOpen
                  ? {
                      borderColor: 'color-mix(in srgb, var(--accent) 55%, transparent)',
                      backgroundColor:
                        'color-mix(in srgb, var(--accent) 14%, transparent)',
                      color: 'var(--accent)',
                    }
                  : { borderColor: 'var(--border)' }
              }
            >
              <Menu className="h-3.5 w-3.5 md:hidden" />
              <MoreHorizontal className="hidden h-3.5 w-3.5 md:inline" />
              <span className="hidden sm:inline">Panels</span>
            </button>

            {panelsMenuOpen && (
              <div
                className="absolute right-0 top-full z-50 mt-1.5 w-64 rounded-[12px] border p-2 shadow-2xl"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--surface)',
                  boxShadow: 'var(--shadow-elevated)',
                }}
              >
                <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Inspector Drawer
                </div>
                <div className="space-y-0.5">
                  {(
                    [
                      { id: 'signals', label: 'Context Signals (7)', key: 'S', icon: SlidersHorizontal },
                      { id: 'why', label: 'Why this layout?', key: 'W', icon: HelpCircle },
                      { id: 'diff', label: 'What changed (Diff)', key: 'M', icon: GitCompareArrows },
                      { id: 'log', label: 'Adaptation Log', key: 'L', icon: History },
                      { id: 'eval', label: 'Evaluation Suite', key: 'E', icon: BarChart3 },
                      { id: 'developer', label: 'Developer JSON', key: 'D', icon: Braces },
                      { id: 'simulator', label: 'Incident & Device Lab', key: 'I', icon: FlaskConical },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = drawerOpen && drawerTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onOpenDrawerTab(item.id);
                          setPanelsMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-[6px] px-2 py-1.5 text-xs text-[var(--text)] hover:bg-white/[0.06]"
                        style={
                          active
                            ? {
                                backgroundColor:
                                  'color-mix(in srgb, var(--accent) 16%, transparent)',
                                color: 'var(--accent)',
                              }
                            : undefined
                        }
                      >
                        <span className="flex items-center gap-2">
                          <Icon className="h-3.5 w-3.5" />
                          {item.label}
                        </span>
                        <kbd className="font-mono text-[10px] text-[var(--muted)]">
                          {item.key}
                        </kbd>
                      </button>
                    );
                  })}
                </div>

                <div
                  className="my-2 border-t pt-2"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Actions &amp; Modes
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      toggleCompareMode();
                      setPanelsMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-[6px] px-2 py-1.5 text-xs text-[var(--text)] hover:bg-white/[0.06]"
                  >
                    <span className="flex items-center gap-2">
                      <Columns2 className="h-3.5 w-3.5" />
                      Before / After Compare
                    </span>
                    {compareMode && (
                      <span className="font-mono text-[10px] text-[#10B981]">ON</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onToggleFocusMode();
                      setPanelsMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-[6px] px-2 py-1.5 text-xs text-[var(--text)] hover:bg-white/[0.06]"
                  >
                    <span className="flex items-center gap-2">
                      <Eye className="h-3.5 w-3.5" />
                      Focus Mode
                    </span>
                    <kbd className="font-mono text-[10px] text-[var(--muted)]">F</kbd>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      toggleLayoutLock();
                      setPanelsMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-[6px] px-2 py-1.5 text-xs text-[var(--text)] hover:bg-white/[0.06]"
                  >
                    <span className="flex items-center gap-2">
                      {layoutLocked ? (
                        <Lock className="h-3.5 w-3.5 text-amber-300" />
                      ) : (
                        <Unlock className="h-3.5 w-3.5" />
                      )}
                      {layoutLocked ? 'Unlock layout' : 'Lock layout'}
                    </span>
                    {layoutLocked && (
                      <span className="font-mono text-[10px] text-amber-300">LOCKED</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="flex w-full items-center gap-2 rounded-[6px] px-2 py-1.5 text-xs text-[var(--text)] hover:bg-white/[0.06]"
                  >
                    <Link2 className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    Copy share link
                  </button>

                  <div className="flex items-center justify-between px-2 py-1.5 text-xs text-[var(--text)]">
                    <span>Rate layout</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleVote('up')}
                        aria-label="Thumbs up for this layout"
                        title="Thumbs up"
                        className={`rounded p-1 ${
                          layoutVote === 'up'
                            ? 'bg-[#10B981]/20 text-[#10B981]'
                            : 'text-[var(--muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVote('down')}
                        aria-label="Thumbs down for this layout"
                        title="Thumbs down"
                        className={`rounded p-1 ${
                          layoutVote === 'down'
                            ? 'bg-rose-500/20 text-rose-400'
                            : 'text-[var(--muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        <ThumbsDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetLearning}
                    className="flex w-full items-center gap-2 rounded-[6px] px-2 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset learning
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex w-full items-center gap-2 rounded-[6px] px-2 py-1.5 text-xs text-[var(--text)] hover:bg-white/[0.06]"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Full Dashboard
                  </button>
                </div>

                {/* Mobile-only extras (Demo, Theme, A11y, Persona) */}
                <div
                  className="my-2 border-t pt-2 md:hidden"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div className="mb-1 flex items-center justify-between px-2 text-[10px] text-[var(--muted)]">
                    <span>Persona</span>
                    <select
                      aria-label="Mobile persona switcher"
                      value={signals.role}
                      onChange={(e) => setSignals({ role: e.target.value as UserRole })}
                      className="rounded border bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text)]"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      {PERSONAS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onStartDemo();
                      setPanelsMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-[6px] px-2 py-1.5 text-xs text-[var(--text)] hover:bg-white/[0.06]"
                  >
                    <Play className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    Start Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleTheme();
                      setPanelsMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-[6px] px-2 py-1.5 text-xs text-[var(--text)] hover:bg-white/[0.06]"
                  >
                    {theme === 'dark' ? (
                      <Sun className="h-3.5 w-3.5" />
                    ) : (
                      <Moon className="h-3.5 w-3.5" />
                    )}
                    {theme === 'dark' ? 'Light theme' : 'Dark theme'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleA11yMode();
                      setPanelsMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-[6px] px-2 py-1.5 text-xs text-[var(--text)] hover:bg-white/[0.06]"
                  >
                    <span className="flex items-center gap-2">
                      <Accessibility className="h-3.5 w-3.5" />
                      Accessibility Mode
                    </span>
                    {a11yMode && (
                      <span className="font-mono text-[10px] text-[#10B981]">ON</span>
                    )}
                  </button>
                </div>

                <div
                  className="mt-1 border-t pt-1.5"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onReplayTour();
                      setPanelsMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-[6px] px-2 py-1.5 text-xs text-[var(--text)] hover:bg-white/[0.06]"
                  >
                    <PlayCircle className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    Replay tour
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenShortcuts();
                      setPanelsMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-[6px] px-2 py-1.5 text-xs text-[var(--text)] hover:bg-white/[0.06]"
                  >
                    <span className="flex items-center gap-2">
                      <Keyboard className="h-3.5 w-3.5" />
                      Keyboard shortcuts
                    </span>
                    <kbd className="font-mono text-[10px] text-[var(--muted)]">?</kbd>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
