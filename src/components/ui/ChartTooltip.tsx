interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  valueSuffix?: string;
  valuePrefix?: string;
}

export function ChartTooltip({
  active,
  payload,
  label,
  valuePrefix = '',
  valueSuffix = '',
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-white/[0.12] bg-[#16161B]/95 px-2.5 py-2 shadow-xl backdrop-blur-sm">
      {label && (
        <div className="mb-1 text-[11px] font-medium text-zinc-400 tabular-nums">
          {label}
        </div>
      )}
      <div className="flex flex-col gap-1">
        {payload.map((entry, idx) => (
          <div
            key={`${entry.name ?? 'item'}-${idx}`}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex items-center gap-1.5 text-zinc-300">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: entry.color ?? '#6366F1' }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-medium text-zinc-100 tabular-nums">
              {valuePrefix}
              {entry.value}
              {valueSuffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
