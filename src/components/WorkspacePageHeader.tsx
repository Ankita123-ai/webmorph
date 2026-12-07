import type { ReactNode } from 'react';

interface PageHeaderProps {
  kicker: string;
  title: string;
  subtitle: string;
  rightSlot?: ReactNode;
}

export function PageHeader({ kicker, title, subtitle, rightSlot }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div className="min-w-0">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--muted)]">
          {kicker}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text)] sm:text-[28px]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">{subtitle}</p>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </header>
  );
}
