import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Command, Search, Sliders, Sparkles, X, Zap } from 'lucide-react';
import { navigate } from '../router';
import { useFeedbackStore } from '../store/feedbackStore';
import { useMorphStore } from '../store/morphStore';

interface PaletteItem {
  id: string;
  group: 'Intent' | 'Signal' | 'Action';
  label: string;
  detail: string;
  keywords: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onReplayTour: () => void;
  onOpenShortcuts: () => void;
}

function fuzzyScore(text: string, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const target = text.toLowerCase();
  if (target.includes(q)) return 100 - target.indexOf(q);

  let qi = 0;
  let score = 0;
  for (let ti = 0; ti < target.length && qi < q.length; ti++) {
    if (target[ti] === q[qi]) {
      score += 2;
      qi++;
    }
  }
  return qi === q.length ? score : 0;
}

export function CommandPalette({
  open,
  onClose,
  onReplayTour,
  onOpenShortcuts,
}: CommandPaletteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);

  const submitIntent = useMorphStore((s) => s.submitIntent);
  const setSignals = useMorphStore((s) => s.setSignals);
  const resetSpec = useMorphStore((s) => s.resetSpec);
  const toggleA11yMode = useMorphStore((s) => s.toggleA11yMode);
  const toggleTheme = useMorphStore((s) => s.toggleTheme);
  const toggleCompareMode = useMorphStore((s) => s.toggleCompareMode);
  const undoMorph = useMorphStore((s) => s.undoMorph);
  const redoMorph = useMorphStore((s) => s.redoMorph);
  const recomputeWithFeedback = useMorphStore((s) => s.recomputeWithFeedback);
  const addToast = useMorphStore((s) => s.addToast);
  const resetLearning = useFeedbackStore((s) => s.resetLearning);

  const items: PaletteItem[] = useMemo(
    () => [
      {
        id: 'intent-failures',
        group: 'Intent',
        label: 'Investigate failed transactions',
        detail: '4-step triage: failures → root cause → events → routing',
        keywords: 'failed transactions 5xx errors debug outage',
        run: () => {
          submitIntent('Investigate failed transactions');
          navigate('/app/workspace');
        },
      },
      {
        id: 'intent-fraud',
        group: 'Intent',
        label: 'Fraud right now',
        detail: 'Velocity alerts, 3DS friction, chargebacks, risk declines',
        keywords: 'fraud alerts velocity 3ds chargebacks risk',
        run: () => {
          submitIntent('Fraud right now');
          navigate('/app/workspace');
        },
      },
      {
        id: 'intent-revenue',
        group: 'Intent',
        label: 'Review revenue & top merchants',
        detail: '24h GMV trend, auth funnel, merchant share, payment mix',
        keywords: 'revenue volume gmv merchants conversion',
        run: () => {
          submitIntent('Review revenue and top merchants');
          navigate('/app/workspace');
        },
      },
      {
        id: 'intent-refunds',
        group: 'Intent',
        label: 'Process urgent refunds queue',
        detail: 'Refund SLA queue, original failures, dispute guard',
        keywords: 'refunds reversals returns credit sla',
        run: () => {
          submitIntent('Process urgent refunds queue');
          navigate('/app/workspace');
        },
      },
      {
        id: 'intent-settlement',
        group: 'Intent',
        label: 'Check settlement & liquidity float',
        detail: 'ACH / FedNow / SEPA batches, reserves, FX exposure',
        keywords: 'settlement payouts ach fednow sepa liquidity fx',
        run: () => {
          submitIntent('Check ACH settlement and liquidity float');
          navigate('/app/workspace');
        },
      },
      {
        id: 'intent-executive',
        group: 'Intent',
        label: 'Executive summary',
        detail: 'High-level KPIs, top accounts, SLA incidents',
        keywords: 'executive summary overview briefing kpi',
        run: () => {
          submitIntent('Executive summary');
          navigate('/app/workspace');
        },
      },
      {
        id: 'sig-mobile',
        group: 'Signal',
        label: 'Set Device: Mobile',
        detail: 'Compact density + single-step Back/Next flow',
        keywords: 'device mobile compact stepper',
        run: () => {
          setSignals({ device: 'mobile' });
          addToast('Device signal set to mobile', 'accent');
        },
      },
      {
        id: 'sig-desktop',
        group: 'Signal',
        label: 'Set Device: Desktop',
        detail: 'Multi-column workflow + supporting rail',
        keywords: 'device desktop wide',
        run: () => {
          setSignals({ device: 'desktop' });
          addToast('Device signal set to desktop', 'accent');
        },
      },
      {
        id: 'sig-urgency-high',
        group: 'Signal',
        label: 'Set Urgency: High',
        detail: 'Boosts SLA incidents and fraud alerts (+0.35)',
        keywords: 'urgency high alerts boost critical',
        run: () => {
          setSignals({ urgency: 'high' });
          addToast('Urgency escalated to high', 'warning');
        },
      },
      {
        id: 'sig-role-exec',
        group: 'Signal',
        label: 'Switch Role: Executive',
        detail: 'Adapts workflow to executive priorities',
        keywords: 'role executive persona',
        run: () => {
          setSignals({ role: 'executive' });
          addToast('Switched role to executive', 'accent');
        },
      },
      {
        id: 'sig-role-ops',
        group: 'Signal',
        label: 'Switch Role: Ops Engineer',
        detail: 'Adapts workflow to engineering diagnostics',
        keywords: 'role ops engineer developer',
        run: () => {
          setSignals({ role: 'ops-engineer' });
          addToast('Switched role to ops-engineer', 'accent');
        },
      },
      {
        id: 'sig-role-support',
        group: 'Signal',
        label: 'Switch Role: Support Agent',
        detail: 'Adapts workflow to merchant & customer support',
        keywords: 'role support agent refunds',
        run: () => {
          setSignals({ role: 'support-agent' });
          addToast('Switched role to support-agent', 'accent');
        },
      },
      {
        id: 'act-reset',
        group: 'Action',
        label: 'Reset to Full Dashboard',
        detail: 'Show all 20 widgets in dense masonry grid',
        keywords: 'reset full dashboard all 20',
        run: () => resetSpec(),
      },
      {
        id: 'act-a11y',
        group: 'Action',
        label: 'Toggle Accessibility Mode',
        detail: 'Large text, high contrast, 1-column, instant transitions',
        keywords: 'accessibility a11y contrast large text',
        run: () => toggleA11yMode(),
      },
      {
        id: 'act-theme',
        group: 'Action',
        label: 'Toggle Light / Dark Theme',
        detail: 'Switch color scheme',
        keywords: 'theme light dark mode sun moon',
        run: () => toggleTheme(),
      },
      {
        id: 'act-undo',
        group: 'Action',
        label: 'Undo Morph (Ctrl+Z)',
        detail: 'Return to previous layout in timeline',
        keywords: 'undo back history timeline',
        run: () => undoMorph(),
      },
      {
        id: 'act-redo',
        group: 'Action',
        label: 'Redo Morph (Ctrl+Shift+Z)',
        detail: 'Step forward in morph timeline',
        keywords: 'redo forward history timeline',
        run: () => redoMorph(),
      },
      {
        id: 'act-compare',
        group: 'Action',
        label: 'Toggle Before / After Compare',
        detail: 'View 20-widget static dashboard next to morphed layout',
        keywords: 'compare before after side by side',
        run: () => toggleCompareMode(),
      },
      {
        id: 'act-reset-learning',
        group: 'Action',
        label: 'Reset Learning Weights',
        detail: 'Clear all saved Pin, Hide, and Thumbs weights',
        keywords: 'reset learning clear feedback weights',
        run: () => {
          resetLearning();
          recomputeWithFeedback();
          addToast('Learning weights reset', 'warning');
        },
      },
      {
        id: 'act-tour',
        group: 'Action',
        label: 'Replay Guided Tour',
        detail: 'Restart the 4-step interactive walkthrough',
        keywords: 'tour onboarding help walkthrough',
        run: () => onReplayTour(),
      },
      {
        id: 'act-shortcuts',
        group: 'Action',
        label: 'Show Keyboard Shortcuts (?)',
        detail: 'View all keyboard commands',
        keywords: 'shortcuts keyboard help keys',
        run: () => onOpenShortcuts(),
      },
    ],
    [
      submitIntent,
      setSignals,
      resetSpec,
      toggleA11yMode,
      toggleTheme,
      undoMorph,
      redoMorph,
      toggleCompareMode,
      resetLearning,
      recomputeWithFeedback,
      addToast,
      onReplayTour,
      onOpenShortcuts,
    ],
  );

  const filtered = useMemo(() => {
    return items
      .map((item) => ({
        item,
        score: fuzzyScore(`${item.group} ${item.label} ${item.detail} ${item.keywords}`, search),
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item);
  }, [items, search]);

  useEffect(() => {
    if (open) {
      const id = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [open]);

  if (!open) return null;

  const safeSelectedIdx = Math.min(selectedIdx, Math.max(0, filtered.length - 1));

  const executeItem = (item: PaletteItem) => {
    setSearch('');
    setSelectedIdx(0);
    onClose();
    item.run();
  };

  const handleClose = () => {
    setSearch('');
    setSelectedIdx(0);
    onClose();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx(() => (filtered.length > 0 ? (safeSelectedIdx + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx(() =>
        filtered.length > 0 ? (safeSelectedIdx - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[safeSelectedIdx]) {
        executeItem(filtered[safeSelectedIdx]);
      } else if (search.trim()) {
        const customQuery = search;
        handleClose();
        submitIntent(customQuery);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
        onClick={handleClose}
      />

      <div
        className="relative z-10 w-full max-w-xl overflow-hidden rounded-[12px] border shadow-2xl"
        style={{
          borderColor: 'var(--border-strong)',
          backgroundColor: 'var(--surface)',
          boxShadow: 'var(--shadow-elevated)',
        }}
      >
        <div
          className="flex items-center gap-2 border-b px-3 py-2.5"
          style={{ borderColor: 'var(--border)' }}
        >
          <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Search intents, signals, and actions"
            placeholder="Search intents, signals, or actions (or press Enter to infer custom text)..."
            className="w-full bg-transparent text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close command palette"
            title="Close (Esc)"
            className="rounded p-1 text-[var(--muted)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-3 py-6 text-center text-xs text-[var(--muted)]">
              No exact command matched. Press{' '}
              <span className="font-mono text-[var(--text)]">Enter</span> to run
              intent inference on &ldquo;{search}&rdquo;.
            </div>
          ) : (
            <ul className="space-y-1" role="listbox">
              {filtered.map((item, idx) => {
                const active = idx === safeSelectedIdx;
                const Icon =
                  item.group === 'Intent'
                    ? Sparkles
                    : item.group === 'Signal'
                      ? Sliders
                      : Zap;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setSelectedIdx(idx)}
                      onClick={() => executeItem(item)}
                      className="flex w-full items-center justify-between gap-3 rounded-[8px] px-3 py-2 text-left transition-colors"
                      style={
                        active
                          ? {
                              backgroundColor:
                                'color-mix(in srgb, var(--accent) 18%, transparent)',
                              color: 'var(--text)',
                            }
                          : { color: 'var(--text)' }
                      }
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Icon
                          className="h-3.5 w-3.5 shrink-0"
                          style={{
                            color: active ? 'var(--accent)' : 'var(--muted)',
                          }}
                        />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium">{item.label}</div>
                          <div className="truncate text-[10px] text-[var(--muted)]">
                            {item.detail}
                          </div>
                        </div>
                      </div>
                      <span
                        className="shrink-0 rounded-[6px] border px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)]"
                        style={{
                          borderColor: 'var(--border)',
                          backgroundColor: 'var(--bg)',
                        }}
                      >
                        {item.group}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div
          className="flex items-center justify-between border-t px-3 py-2 font-mono text-[10px] text-[var(--muted)]"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
        >
          <span className="inline-flex items-center gap-1">
            <Command className="h-3 w-3" /> ↑↓ navigate · ↵ run · Esc close
          </span>
          <span>{filtered.length} commands</span>
        </div>
      </div>
    </div>
  );
}
