import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldAlert,
  Sparkles,
  UserCircle2,
  Zap,
} from 'lucide-react';
import type { UserRole } from '../engine/types';
import { navigate } from '../router';
import { DEMO_ACCOUNT_SEEDS, useAuthStore } from '../store/authStore';

export type DemoPreset = (typeof DEMO_ACCOUNT_SEEDS)[number];
export const DEMO_ACCOUNTS = DEMO_ACCOUNT_SEEDS;

interface LoginPageProps {
  onSuccessRedirect?: () => void;
}

export function LoginPage({ onSuccessRedirect }: LoginPageProps) {
  const signIn = useAuthStore((s) => s.signIn);
  const signUp = useAuthStore((s) => s.signUp);
  const continueAsGuest = useAuthStore((s) => s.continueAsGuest);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [preferredRole, setPreferredRole] = useState<UserRole>('ops-engineer');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);

  const validate = (): boolean => {
    const nextErrors: { name?: string; email?: string; password?: string } = {};
    const trimmedEmail = email.trim();
    if (mode === 'signup' && name.trim().length < 2) {
      nextErrors.name = 'Enter your name (at least 2 characters).';
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const result =
        mode === 'signin'
          ? await signIn(email, password, rememberMe)
          : await signUp({
              name,
              email,
              password,
              role: preferredRole,
              rememberMe,
            });
      if (!result.ok) {
        setFormError(result.error ?? 'Unable to sign in. Check your details.');
        return;
      }
      if (onSuccessRedirect) {
        onSuccessRedirect();
      } else {
        navigate('/app');
      }
    } catch {
      setFormError('Something went wrong while verifying your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const applyDemoPreset = (preset: DemoPreset) => {
    setMode('signin');
    setEmail(preset.email);
    setPassword(preset.password);
    setPreferredRole(preset.role);
    setFieldErrors({});
    setFormError(null);
  };

  const handleGuest = () => {
    continueAsGuest(preferredRole);
    if (onSuccessRedirect) {
      onSuccessRedirect();
    } else {
      navigate('/app');
    }
  };

  return (
    <div
      className="grid min-h-screen grid-cols-1 lg:grid-cols-12"
      style={{
        backgroundColor: 'var(--canvas)',
        color: 'var(--text-light)',
      }}
    >
      {/* Left Brand Panel */}
      <aside
        className="relative flex flex-col justify-between overflow-hidden p-8 text-white sm:p-12 lg:col-span-5"
        style={{
          background:
            'radial-gradient(circle at 18% 20%, rgba(91, 91, 240, 0.28), transparent 46%), linear-gradient(155deg, #0E1016 0%, #141728 55%, #11131C 100%)',
        }}
      >
        <div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to overview
          </button>

          <div className="mt-10 flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
              style={{
                backgroundColor: 'var(--accent)',
                boxShadow: '0 8px 24px rgba(91, 91, 240, 0.45)',
              }}
            >
              <Zap className="h-5 w-5" />
            </span>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">
                WebMorph
              </span>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-indigo-300">
                Payments Operations
              </p>
            </div>
          </div>

          <h1 className="mt-8 text-2xl font-bold leading-snug tracking-tight text-white sm:text-3xl">
            Workspaces shaped around your exact operational intent.
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            Sign in with a local profile to keep your pinned widgets, layout feedback,
            persona, and last task workflow synced on this device.
          </p>

          <ul className="mt-8 space-y-3.5 text-sm text-slate-200">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1FA67A]" />
              <span>Intent detection reduces 20-widget clutter to 4 focused steps</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5B5BF0]" />
              <span>Role-aware layouts tailored for Ops, Executive, and Support</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1BA6C9]" />
              <span>Remembered preferences restored immediately when you return</span>
            </li>
          </ul>
        </div>

        <p className="mt-10 font-mono text-[11px] text-slate-400">
          SNH-WD-02 · Client-side demo auth with Web Crypto SHA-256
        </p>
      </aside>

      {/* Right Auth Form Panel */}
      <main className="flex flex-col items-center justify-center px-5 py-10 sm:px-10 lg:col-span-7">
        <div
          className="w-full max-w-md rounded-[14px] border p-6 sm:p-8"
          style={{
            backgroundColor: 'var(--surface-light)',
            borderColor: 'var(--border-light)',
            boxShadow:
              'inset 0 2px 0 0 rgba(91, 91, 240, 0.1), 0 14px 36px -14px rgba(20, 22, 31, 0.14)',
          }}
        >
          {/* Sign in / Create account segmented toggle */}
          <div
            className="mb-6 grid grid-cols-2 rounded-xl border p-1"
            style={{
              borderColor: 'var(--border-light)',
              backgroundColor: 'var(--canvas)',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setFieldErrors({});
                setFormError(null);
              }}
              className="rounded-lg py-2 text-xs font-semibold transition-colors sm:text-sm"
              style={{
                backgroundColor: mode === 'signin' ? 'var(--hero-ink)' : 'transparent',
                color: mode === 'signin' ? '#FFFFFF' : 'var(--muted-light)',
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setFieldErrors({});
                setFormError(null);
              }}
              className="rounded-lg py-2 text-xs font-semibold transition-colors sm:text-sm"
              style={{
                backgroundColor: mode === 'signup' ? 'var(--hero-ink)' : 'transparent',
                color: mode === 'signup' ? '#FFFFFF' : 'var(--muted-light)',
              }}
            >
              Create account
            </button>
          </div>

          <h2 className="text-xl font-bold tracking-tight text-[var(--text-light)]">
            {mode === 'signin' ? 'Welcome back' : 'Create a local profile'}
          </h2>
          <p className="mt-1 text-xs text-[var(--muted-light)]">
            {mode === 'signin'
              ? 'Enter your credentials or pick a demo role below.'
              : 'Your account remembers pins, theme, persona, and workflow history.'}
          </p>

          {/* Try a demo account buttons */}
          <div className="mt-5">
            <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-light)]">
              <Sparkles className="h-3 w-3 text-[var(--accent)]" />
              Try a demo account
            </p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((preset) => {
                const selected =
                  email.trim().toLowerCase() === preset.email && mode === 'signin';
                return (
                  <button
                    key={preset.role}
                    type="button"
                    onClick={() => applyDemoPreset(preset)}
                    className="rounded-lg border px-2 py-2 text-center text-[11px] font-semibold transition-colors"
                    style={{
                      borderColor: selected ? 'var(--accent)' : 'var(--border-light)',
                      backgroundColor: selected
                        ? 'rgba(91, 91, 240, 0.1)'
                        : 'var(--canvas)',
                      color: selected ? 'var(--accent)' : 'var(--text-light)',
                    }}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs"
              style={{
                borderColor: 'rgba(240, 85, 106, 0.4)',
                backgroundColor: 'rgba(240, 85, 106, 0.08)',
                color: '#B42338',
              }}
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label
                    htmlFor="login-name"
                    className="block text-xs font-semibold text-[var(--text-light)]"
                  >
                    Full name
                  </label>
                  <input
                    id="login-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Priya Sharma"
                    className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-[var(--text-light)] outline-none focus:border-[var(--accent)]"
                    style={{
                      borderColor: fieldErrors.name
                        ? '#F0556A'
                        : 'var(--border-light)',
                      backgroundColor: '#FFFFFF',
                    }}
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-[11px] text-[#C93047]">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="login-role"
                    className="block text-xs font-semibold text-[var(--text-light)]"
                  >
                    Preferred role
                  </label>
                  <select
                    id="login-role"
                    value={preferredRole}
                    onChange={(e) => setPreferredRole(e.target.value as UserRole)}
                    className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-[var(--text-light)] outline-none focus:border-[var(--accent)]"
                    style={{
                      borderColor: 'var(--border-light)',
                      backgroundColor: '#FFFFFF',
                    }}
                  >
                    <option value="ops-engineer">Ops Engineer</option>
                    <option value="executive">Executive</option>
                    <option value="support-agent">Support Agent</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[var(--text-light)]"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-[var(--text-light)] outline-none focus:border-[var(--accent)]"
                style={{
                  borderColor: fieldErrors.email
                    ? '#F0556A'
                    : 'var(--border-light)',
                  backgroundColor: '#FFFFFF',
                }}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-[11px] text-[#C93047]">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[var(--text-light)]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border py-2 pl-3 pr-10 text-sm text-[var(--text-light)] outline-none focus:border-[var(--accent)]"
                  style={{
                    borderColor: fieldErrors.password
                      ? '#F0556A'
                      : 'var(--border-light)',
                    backgroundColor: '#FFFFFF',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--muted-light)] hover:text-[var(--text-light)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-[11px] text-[#C93047]">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-light)]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#5B5BF0]"
                />
                Remember me
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <div className="mt-4">
            <button
              type="button"
              onClick={handleGuest}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold text-[var(--text-light)] transition-colors hover:bg-black/5 sm:text-sm"
              style={{ borderColor: 'var(--border-light)' }}
            >
              <UserCircle2 className="h-4 w-4 text-[var(--muted-light)]" />
              Continue as guest
            </button>
          </div>

          <p className="mt-5 text-center font-mono text-[11px] text-[var(--muted-light)]">
            Demo login stored on this device only.
          </p>
        </div>
      </main>
    </div>
  );
}
