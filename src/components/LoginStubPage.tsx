import { ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import { navigate } from '../router';

export function LoginStubPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-6 py-16 text-[var(--text)]">
      <div
        className="w-full max-w-md rounded-[14px] border p-8"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="mb-6 flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl border"
            style={{
              backgroundColor: 'rgba(91, 91, 240, 0.12)',
              borderColor: 'rgba(91, 91, 240, 0.35)',
              color: 'var(--accent)',
            }}
          >
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
              WebMorph Auth · Demo
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-[var(--text)]">
              Sign in to Workspace
            </h1>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[var(--muted)]">
          Demo authentication gateway for the WebMorph payments-operations workspace.
          Enter directly into the live workspace with your current role and intent context.
        </p>

        <div
          className="mt-5 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs text-[var(--muted)]"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--surface-elevated)',
          }}
        >
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
          <span>
            Demo session only — local rules, Gemini fallback, and synthetic payments telemetry.
          </span>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => navigate('/app')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            Continue to workspace
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex w-full items-center justify-center rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:opacity-90"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--text)',
            }}
          >
            Back to overview
          </button>
        </div>
      </div>
    </div>
  );
}
