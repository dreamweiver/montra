"use client";

// =============================================================================
// ChartTooltip
// =============================================================================
// Shared, theme-aware tooltip for Recharts bar/donut charts. Styled with
// Tailwind tokens (bg-popover / text-popover-foreground) so it adapts to
// light and dark mode without any global CSS overrides.
// =============================================================================

import { formatCurrency } from "@/lib/utils";

interface TooltipEntry {
  name?: string;
  value?: number;
  color?: string;
  fill?: string;
  dataKey?: string | number;
  payload?: { name?: string; fill?: string; color?: string };
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
  /** For single-series (pie/donut) tooltips, use the slice name over series label. */
  useItemName?: boolean;
  currency?: string;
}

export function ChartTooltip({
  active,
  payload,
  label,
  useItemName,
  currency,
}: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-sm shadow-md">
      {label != null && label !== "" && (
        <p className="mb-1 font-semibold text-popover-foreground">{label}</p>
      )}
      {payload.map((entry, i) => {
        const swatch =
          entry.color || entry.fill || entry.payload?.fill || entry.payload?.color;
        const name = useItemName ? entry.payload?.name ?? entry.name : entry.name;
        return (
          <div key={i} className="flex items-center gap-2 text-popover-foreground">
            {swatch && (
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: swatch }}
              />
            )}
            <span>{name}</span>
            <span className="ml-auto pl-3 font-medium tabular-nums">
              {formatCurrency(entry.value ?? 0, currency)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
