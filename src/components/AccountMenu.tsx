import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  LogOut,
  RotateCcw,
  Settings,
  Trash2,
} from 'lucide-react';
import type { UserRole } from '../engine/types';
import { navigate } from '../router';
import { useAuthStore } from '../store/authStore';
import { useFeedbackStore } from '../store/feedbackStore';
import { useMorphStore } from '../store/morphStore';
import {
  useUserMemoryStore,
  type PreferredLanguage,
} from '../store/userMemoryStore';

const ROLE_LABEL: Record<UserRole, string> = {
  'ops-engineer': 'Ops Engineer',
  executive: 'Executive',
  'support-agent': 'Support Agent',
};

const LANGUAGES: { value: PreferredLanguage; label: string }[] = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-IN', label: 'English (IN)' },
  { value: 'hi-IN', label: 'Hindi (IN)' },
  { value: 'kn-IN', label: 'Kannada (IN)' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'WM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface AccountMenuProps {
  onOpenSettings: () => void;
}

export function AccountMenu({ onOpenSettings }: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const session = useAuthStore((s) => s.session);
  const signOut = useAuthStore((s) => s.signOut);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);
  const role = useMorphStore((s) => s.signals.role);
  const recomputeWithFeedback = useMorphStore((s) => s.recomputeWithFeedback);
  const addToast = useMorphStore((s) => s.addToast);
  const resetLearning = useFeedbackStore((s) => s.resetLearning);

  const language = useUserMemoryStore((s) => s.language);
  const setLanguage = useUserMemoryStore((s) => s.setLanguage);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (open && menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
        setConfirmDelete(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setConfirmDelete(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!session) return null;

  const initials = getInitials(session.name);
  const personaLabel = ROLE_LABEL[role] ?? 'Ops Engineer';

  const handleResetLearning = () => {
    resetLearning();
    recomputeWithFeedback();
    addToast('Personalization weights reset for your profile', 'neutral');
    setOpen(false);
  };

  const handleSignOut = () => {
    setOpen(false);
    signOut();
    navigate('/login');
  };

  const handleDeleteAccount = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setOpen(false);
    setConfirmDelete(false);
    deleteAccount(session.userId);
    navigate('/login');
  };

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setConfirmDelete(false);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${session.name}`}
        className="flex h-8 items-center gap-1.5 rounded-[8px] border px-1.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-white/[0.06]"
        style={{ borderColor: 'var(--border)' }}
      >
        <span
          className="flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10px] font-bold text-white"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          {initials}
        </span>
        <span className="hidden max-w-[92px] truncate xl:inline">
          {session.name}
        </span>
        <ChevronDown className="h-3 w-3 text-[var(--muted)]" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-1.5 w-64 rounded-[12px] border p-2.5 shadow-2xl"
          style={{
            borderColor: 'var(--border-strong)',
            backgroundColor: 'var(--surface)',
            boxShadow: 'var(--shadow-elevated)',
          }}
        >
          {/* User identity & persona badge */}
          <div
            className="mb-2 flex items-center gap-2.5 border-b pb-2.5"
            style={{ borderColor: 'var(--border)' }}
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-xs font-semibold text-[var(--text)]">
                  {session.name}
                </p>
                {session.isGuest && (
                  <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-[var(--muted)]">
                    Guest
                  </span>
                )}
              </div>
              <p className="truncate font-mono text-[10px] text-[var(--muted)]">
                {session.email}
              </p>
              <span
                className="mt-1 inline-block rounded-full px-2 py-0.5 font-mono text-[10px] font-medium"
                style={{
                  backgroundColor: 'rgba(91, 91, 240, 0.14)',
                  color: 'var(--accent)',
                }}
              >
                {personaLabel}
              </span>
            </div>
          </div>

          {/* Language preference */}
          <div className="mb-2 px-1">
            <label
              htmlFor="account-lang-select"
              className="block font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]"
            >
              Voice &amp; Locale
            </label>
            <select
              id="account-lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as PreferredLanguage)}
              className="mt-1 w-full rounded-[6px] border bg-[var(--bg)] px-2 py-1 text-xs text-[var(--text)]"
              style={{ borderColor: 'var(--border)' }}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-0.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenSettings();
              }}
              className="flex w-full items-center gap-2 rounded-[6px] px-2 py-1.5 text-xs text-[var(--text)] hover:bg-white/[0.06]"
            >
              <Settings className="h-3.5 w-3.5 text-[var(--muted)]" />
              Settings
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={handleResetLearning}
              className="flex w-full items-center gap-2 rounded-[6px] px-2 py-1.5 text-xs text-[var(--text)] hover:bg-white/[0.06]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[var(--muted)]" />
              Reset my learning
            </button>

            {!session.isGuest && (
              <button
                type="button"
                role="menuitem"
                onClick={handleDeleteAccount}
                className="flex w-full items-center gap-2 rounded-[6px] px-2 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {confirmDelete ? 'Confirm delete profile?' : 'Delete local profile'}
              </button>
            )}
          </div>

          <div
            className="mt-2 border-t pt-1.5"
            style={{ borderColor: 'var(--border)' }}
          >
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2 rounded-[6px] px-2 py-1.5 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
