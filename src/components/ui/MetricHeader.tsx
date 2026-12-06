import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

interface MetricHeaderProps {
  value: string;
  label?: string;
  delta?: string;
  deltaPositive?: boolean;
  secondary?: string;
}

export function MetricHeader({
  value,
  label,
  delta,
  deltaPositive = true,
  secondary,
}: MetricHeaderProps) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-semibold tracking-tight text-zinc-100 tabular-nums">
          {value}
        </span>
        {delta && (
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-medium tabular-nums ${
              deltaPositive ? 'text-[#10B981]' : 'text-rose-400'
            }`}
          >
            {deltaPositive ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {delta}
          </span>
        )}
      </div>
      {(label || secondary) && (
        <span className="text-xs text-zinc-400 tabular-nums">
          {secondary ?? label}
        </span>
      )}
    </div>
  );
}
