import { ArrowLeft, Compass, LayoutGrid } from 'lucide-react';
import { navigate } from '../router';

interface NotFoundPageProps {
  path: string;
}

export function NotFoundPage({ path }: NotFoundPageProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-6 py-16 text-[var(--text)]">
      <div
        className="w-full max-w-md rounded-[14px] border p-8 text-center"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div
          className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl border"
          style={{
            backgroundColor: 'rgba(91, 91, 240, 0.12)',
            borderColor: 'rgba(91, 91, 240, 0.35)',
            color: 'var(--accent)',
          }}
        >
          <Compass className="h-6 w-6" />
        </div>

        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
          404 · Route Not Found
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text)]">
          We couldn&apos;t find that view
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          No route matches{' '}
          <code className="rounded bg-black/20 px-1.5 py-0.5 font-mono text-xs text-[var(--text)]">
            #{path}
          </code>
          . Jump back to the WebMorph landing page or open the payments workspace.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:opacity-90"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--surface-elevated)',
              color: 'var(--text)',
            }}
          >
            <ArrowLeft className="h-4 w-4" />
            Landing page
          </button>
          <button
            type="button"
            onClick={() => navigate('/app')}
            className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <LayoutGrid className="h-4 w-4" />
            Open workspace
          </button>
        </div>
      </div>
    </div>
  );
}
