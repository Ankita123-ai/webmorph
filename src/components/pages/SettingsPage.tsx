import { useState } from 'react';
import {
  Accessibility,
  Braces,
  Check,
  Copy,
  Keyboard,
  Link2,
  PlayCircle,
  RotateCcw,
} from 'lucide-react';
import type { LayoutDensity, UserRole } from '../../engine/types';
import { useFeedbackStore } from '../../store/feedbackStore';
import { buildShareUrl, useMorphStore } from '../../store/morphStore';
import {
  useUserMemoryStore,
  type PreferredLanguage,
} from '../../store/userMemoryStore';
import { Badge } from '../ui/Badge';

interface SettingsPageProps {
  onReplayTour: () => void;
  onOpenShortcuts: () => void;
}

export function SettingsPage({
  onReplayTour,
  onOpenShortcuts,
}: SettingsPageProps) {
  const [copiedJson, setCopiedJson] = useState(false);

  const currentSpec = useMorphStore((s) => s.currentSpec);
  const signals = useMorphStore((s) => s.signals);
  const lastInput = useMorphStore((s) => s.lastInput);
  const theme = useMorphStore((s) => s.theme);
  const a11yMode = useMorphStore((s) => s.a11yMode);

  const setSignals = useMorphStore((s) => s.setSignals);
  const toggleTheme = useMorphStore((s) => s.toggleTheme);
  const toggleA11yMode = useMorphStore((s) => s.toggleA11yMode);
  const setDensity = useMorphStore((s) => s.setDensity);
  const recomputeWithFeedback = useMorphStore((s) => s.recomputeWithFeedback);
  const addToast = useMorphStore((s) => s.addToast);

  const resetLearning = useFeedbackStore((s) => s.resetLearning);
  const language = useUserMemoryStore((s) => s.language);
  const setLanguage = useUserMemoryStore((s) => s.setLanguage);

  const reducedMotion = signals.accessibility === 'reduced-motion';

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(currentSpec, null, 2));
      setCopiedJson(true);
      addToast('LayoutSpec JSON copied', 'success');
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      addToast('Clipboard copy failed', 'warning');
    }
  };

  const handleCopyShareLink = async () => {
    const shareUrl = buildShareUrl(currentSpec, lastInput, signals);
    try {
      await navigator.clipboard.writeText(shareUrl);
      addToast('Share link copied to clipboard', 'success');
    } catch {
      addToast('Share URL ready in address bar', 'neutral');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 pb-10 lg:grid-cols-12">
      {/* Left Preferences Column */}
      <div className="space-y-5 lg:col-span-6">
        {/* Persona & Density */}
        <section className="wm-card space-y-4 p-5">
          <h2 className="text-sm font-semibold text-[var(--text)]">
            Role &amp; Layout Preferences
          </h2>

          <div>
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
              Persona
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'ops-engineer', label: 'Ops Engineer' },
                  { id: 'executive', label: 'Executive' },
                  { id: 'support-agent', label: 'Support Agent' },
                ] as { id: UserRole; label: string }[]
              ).map((p) => {
                const active = signals.role === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSignals({ role: p.id })}
                    className="rounded-lg border px-2.5 py-2 text-xs font-medium"
                    style={{
                      borderColor: active ? 'var(--accent)' : 'var(--border)',
                      backgroundColor: active
                        ? 'color-mix(in srgb, var(--accent) 16%, transparent)'
                        : 'var(--bg)',
                      color: active ? 'var(--accent)' : 'var(--text)',
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">
              Density
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['compact', 'focused', 'expanded'] as LayoutDensity[]).map((d) => {
                const active = currentSpec.density === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDensity(d)}
                    className="rounded-lg border px-2.5 py-2 text-xs font-medium capitalize"
                    style={{
                      borderColor: active ? 'var(--accent)' : 'var(--border)',
                      backgroundColor: active
                        ? 'color-mix(in srgb, var(--accent) 16%, transparent)'
                        : 'var(--bg)',
                      color: active ? 'var(--accent)' : 'var(--text)',
                    }}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Theme, Language & Accessibility */}
        <section className="wm-card space-y-4 p-5">
          <h2 className="text-sm font-semibold text-[var(--text)]">
            Appearance, Language &amp; Accessibility
          </h2>

          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[var(--text)]">Color Theme</p>
              <p className="text-[11px] text-[var(--muted)]">
                Currently {theme === 'dark' ? 'Dark Ink' : 'Warm Light'}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg border px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-white/[0.06]"
              style={{ borderColor: 'var(--border)' }}
            >
              Switch to {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>

          <div>
            <label
              htmlFor="settings-lang"
              className="block text-xs font-medium text-[var(--text)]"
            >
              Voice &amp; Locale Language
            </label>
            <select
              id="settings-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value as PreferredLanguage)}
              className="mt-1.5 w-full rounded-lg border bg-[var(--bg)] px-3 py-2 text-xs text-[var(--text)]"
              style={{ borderColor: 'var(--border)' }}
            >
              <option value="en-US">English (US) · en-US</option>
              <option value="en-IN">English (India) · en-IN</option>
              <option value="hi-IN">Hindi (India) · hi-IN</option>
              <option value="kn-IN">Kannada (India) · kn-IN</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-2 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2">
              <Accessibility className="h-4 w-4 text-[#1FA67A]" />
              <div>
                <p className="text-xs font-medium text-[var(--text)]">
                  Accessibility Mode
                </p>
                <p className="text-[11px] text-[var(--muted)]">
                  18px typography, high contrast, single column
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleA11yMode}
              className="rounded-lg border px-3 py-1.5 text-xs font-semibold"
              style={{
                borderColor: a11yMode ? '#1FA67A' : 'var(--border)',
                color: a11yMode ? '#1FA67A' : 'var(--text)',
              }}
            >
              {a11yMode ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[var(--text)]">Reduced Motion</p>
              <p className="text-[11px] text-[var(--muted)]">
                Disables horizontal slide transitions in workspace
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setSignals({
                  accessibility: reducedMotion ? 'none' : 'reduced-motion',
                })
              }
              className="rounded-lg border px-3 py-1.5 text-xs font-semibold"
              style={{
                borderColor: reducedMotion ? 'var(--accent)' : 'var(--border)',
                color: reducedMotion ? 'var(--accent)' : 'var(--text)',
              }}
            >
              {reducedMotion ? 'Reduced' : 'Animated'}
            </button>
          </div>
        </section>

        {/* Actions */}
        <section className="wm-card flex flex-wrap gap-2 p-5">
          <button
            type="button"
            onClick={() => {
              resetLearning();
              recomputeWithFeedback();
              addToast('Learned layout weights reset', 'neutral');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
            style={{ borderColor: 'rgba(240, 85, 106, 0.35)' }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset learning
          </button>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium text-[var(--text)] hover:bg-white/[0.06]"
            style={{ borderColor: 'var(--border)' }}
          >
            <Link2 className="h-3.5 w-3.5 text-[var(--accent)]" />
            Copy share link
          </button>

          <button
            type="button"
            onClick={onReplayTour}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium text-[var(--text)] hover:bg-white/[0.06]"
            style={{ borderColor: 'var(--border)' }}
          >
            <PlayCircle className="h-3.5 w-3.5 text-[var(--accent)]" />
            Replay tour
          </button>

          <button
            type="button"
            onClick={onOpenShortcuts}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium text-[var(--text)] hover:bg-white/[0.06]"
            style={{ borderColor: 'var(--border)' }}
          >
            <Keyboard className="h-3.5 w-3.5" />
            Shortcuts (?)
          </button>
        </section>
      </div>

      {/* Right Column: Developer JSON */}
      <section className="wm-card flex flex-col p-5 lg:col-span-6">
        <div className="flex items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2">
            <Braces className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-sm font-semibold text-[var(--text)]">
              Developer LayoutSpec JSON
            </h2>
            <Badge tone="indigo">{currentSpec.intent}</Badge>
          </div>
          <button
            type="button"
            onClick={handleCopyJson}
            className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:bg-white/[0.06]"
            style={{ borderColor: 'var(--border)' }}
          >
            {copiedJson ? <Check className="h-3.5 w-3.5 text-[#1FA67A]" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedJson ? 'Copied' : 'Copy JSON'}
          </button>
        </div>

        <pre
          className="mt-3 max-h-[540px] flex-1 overflow-auto rounded-xl border p-3 font-mono text-[11px] leading-relaxed text-[var(--text)]"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
        >
          {JSON.stringify(currentSpec, null, 2)}
        </pre>
      </section>
    </div>
  );
}
