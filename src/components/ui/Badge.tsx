import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'indigo' | 'emerald' | 'amber' | 'rose';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-white/[0.04] text-[var(--muted)] border-[var(--border)]',
  indigo: 'bg-[#6366F1]/12 text-[#A5B4FC] border-[#6366F1]/30',
  emerald: 'bg-[#10B981]/12 text-[#10B981] border-[#10B981]/30',
  amber: 'bg-amber-500/12 text-amber-400 border-amber-500/30',
  rose: 'bg-rose-500/12 text-rose-400 border-rose-500/30',
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ children, tone = 'neutral', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[6px] border px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none tracking-tight tabular-nums ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
