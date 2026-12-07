import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Command,
  Menu,
  Mic,
  MicOff,
  Moon,
  Play,
  Sparkles,
  Sun,
} from 'lucide-react';
import { navigate } from '../router';
import { useMorphStore } from '../store/morphStore';
import { useUserMemoryStore } from '../store/userMemoryStore';
import { AccountMenu } from './AccountMenu';
import { APP_PAGE_META, type AppPageId } from './workspacePageMeta';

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

interface WorkspaceTopBarProps {
  activePage: AppPageId;
  onOpenMobileSidebar: () => void;
  onOpenPalette: () => void;
  demoActive: boolean;
  onStartDemo: () => void;
  onAfterMorphNavigate?: () => void;
}

export function WorkspaceTopBar({
  activePage,
  onOpenMobileSidebar,
  onOpenPalette,
  demoActive,
  onStartDemo,
  onAfterMorphNavigate,
}: WorkspaceTopBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [listening, setListening] = useState(false);

  const commandInputDraft = useMorphStore((s) => s.commandInputDraft);
  const theme = useMorphStore((s) => s.theme);
  const setCommandInputDraft = useMorphStore((s) => s.setCommandInputDraft);
  const submitIntent = useMorphStore((s) => s.submitIntent);
  const toggleTheme = useMorphStore((s) => s.toggleTheme);
  const addToast = useMorphStore((s) => s.addToast);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
    };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const spec = submitIntent(commandInputDraft);
    if (spec.intent !== 'full_dashboard') {
      onAfterMorphNavigate?.();
    } else {
      navigate('/app/overview');
    }
    inputRef.current?.blur();
  };

  const handleToggleVoice = () => {
    if (listening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
      setListening(false);
      return;
    }

    const RecognitionCtor = getSpeechRecognitionCtor();
    if (!RecognitionCtor) {
      addToast('Voice input requires Chrome, Edge, or Safari Web Speech API.', 'warning');
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = useUserMemoryStore.getState().language || 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? '';
        if (transcript) {
          setCommandInputDraft(transcript);
          const spec = submitIntent(transcript);
          if (spec.intent !== 'full_dashboard') {
            onAfterMorphNavigate?.();
          }
          addToast(`Voice: "${transcript}"`, 'accent');
        }
      };
      recognition.onerror = () => {
        setListening(false);
        addToast('Voice capture cancelled or microphone unavailable.', 'warning');
      };
      recognition.onend = () => {
        setListening(false);
      };
      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
      addToast('Could not start browser speech recognition.', 'warning');
    }
  };

  const pageMeta = APP_PAGE_META[activePage];

  return (
    <header
      className="wm-accent-transition sticky top-0 z-30 h-14 border-b backdrop-blur-md"
      style={{
        borderColor: 'var(--border)',
        backgroundColor: 'color-mix(in srgb, var(--surface) 90%, transparent)',
      }}
    >
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-5">
        {/* Breadcrumb + mobile sidebar trigger */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open navigation menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg border text-[var(--text)] hover:bg-white/[0.06] lg:hidden"
            style={{ borderColor: 'var(--border)' }}
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="hidden items-center gap-1.5 text-xs sm:flex">
            <span className="font-medium text-[var(--muted)]">WebMorph</span>
            <span className="text-[var(--muted)]">/</span>
            <span className="font-semibold text-[var(--text)]">{pageMeta.breadcrumb}</span>
          </div>
        </div>

        {/* Command Bar with Mic + Ctrl+K */}
        <form
          onSubmit={handleSubmit}
          className="relative flex min-w-0 max-w-xl flex-1 items-center rounded-[10px] border px-2.5 py-1 transition-colors focus-within:border-[var(--accent)]"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--bg)',
          }}
        >
          <Sparkles
            className="mr-2 h-3.5 w-3.5 shrink-0"
            style={{ color: 'var(--accent)' }}
          />
          <input
            ref={inputRef}
            type="text"
            aria-label="Describe what you want to do"
            value={commandInputDraft}
            onChange={(e) => setCommandInputDraft(e.target.value)}
            placeholder="Describe a task (e.g. failed transactions, fraud, executive summary)..."
            className="min-w-0 flex-1 bg-transparent text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none sm:text-[13px]"
          />

          <button
            type="button"
            onClick={handleToggleVoice}
            aria-label={listening ? 'Stop voice input' : 'Start voice input'}
            title={listening ? 'Stop voice input' : 'Voice command'}
            className={`ml-1 rounded-md p-1 transition-colors ${
              listening
                ? 'bg-rose-500/20 text-rose-400'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open command palette"
            title="Command Palette (Ctrl+K)"
            className="ml-1 hidden items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)] transition-colors hover:text-[var(--text)] sm:inline-flex"
            style={{ borderColor: 'var(--border)' }}
          >
            <Command className="h-2.5 w-2.5" />
            <span>K</span>
          </button>
        </form>

        {/* Right: Demo button, Theme toggle, Account Menu (nothing else) */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onStartDemo}
            disabled={demoActive}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-white/[0.06] disabled:opacity-50"
            style={{ borderColor: 'var(--border)' }}
          >
            <Play className="h-3 w-3" style={{ color: 'var(--accent)' }} />
            <span className="hidden sm:inline">Demo</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border text-[var(--text)] transition-colors hover:bg-white/[0.06]"
            style={{ borderColor: 'var(--border)' }}
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>

          <AccountMenu onOpenSettings={() => navigate('/app/settings')} />
        </div>
      </div>
    </header>
  );
}
