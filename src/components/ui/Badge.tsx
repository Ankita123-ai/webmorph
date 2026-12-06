import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'indigo' | 'emerald' | 'amber' | 'rose';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-white/[0.04] text-zinc-300 border-white/[0.08]',
  indigo: 'bg-[#6366F1]/12 text-[#A5B4FC] border-[#6366F1]/30',
  emerald: 'bg-[#10B981]/12 text-[#6EE7B7] border-[#10B981]/30',
  amber: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
  rose: 'bg-rose-500/10 text-rose-300 border-rose-500/25',
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ children, tone = 'neutral', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-none tracking-tight ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
