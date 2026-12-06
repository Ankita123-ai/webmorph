interface ProgressBarProps {
  percent: number;
  tone?: 'indigo' | 'emerald' | 'muted';
  className?: string;
}

export function ProgressBar({
  percent,
  tone = 'indigo',
  className = '',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const barColor =
    tone === 'emerald'
      ? 'bg-[#10B981]'
      : tone === 'muted'
        ? 'bg-zinc-500'
        : 'bg-[#6366F1]';

  return (
    <div
      className={`h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06] ${className}`}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
