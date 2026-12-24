"use client";

// =============================================================================
// SpendingChart Component
// =============================================================================
// Displays spending breakdown by category as a donut chart (Recharts).
// =============================================================================

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Card } from "@/components/ui/card";
import { ChartTooltip } from "@/components/shared/ChartTooltip";
import { formatCurrency } from "@/lib/utils";
import { useMounted } from "@/hooks/useMounted";

// =============================================================================
// Types
// =============================================================================
interface CategorySpending {
  category: string;
  amount: number;
  percentage: number;
  color: string;
  icon: string;
}

interface SpendingChartProps {
  data: CategorySpending[];
  title?: string;
}

// =============================================================================
// Main Component
// =============================================================================
export default function SpendingChart({
  data,
  title = "Spending by Category",
}: SpendingChartProps) {
  const mounted = useMounted();

  if (data.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        <div className="flex items-center justify-center h-48 md:h-64 text-muted-foreground">
          No expense data available
        </div>
      </Card>
    );
  }

  const chartData = data.map((item) => ({
    name: item.category,
    value: item.amount,
    color: item.color,
  }));

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>

      <div className="flex flex-col lg:flex-row items-center gap-6">
        {/* Donut Chart */}
        <div className="h-48 w-full md:h-64 lg:w-1/2">
          {mounted && (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="60%"
                  outerRadius="90%"
                  paddingAngle={2}
                  stroke="var(--card)"
                  strokeWidth={2}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip useItemName />} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Legend */}
        <div className="w-full lg:w-1/2 space-y-3">
          {data.slice(0, 6).map((item) => (
            <div key={item.category} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm">
                  {item.icon} {item.category}
                </span>
              </div>
              <div className="text-right">
                <span className="text-sm font-medium tabular-nums">
                  {formatCurrency(item.amount)}
                </span>
                <span className="text-xs text-muted-foreground ml-2 tabular-nums">
                  ({item.percentage.toFixed(1)}%)
                </span>
              </div>
            </div>
          ))}
          {data.length > 6 && (
            <p className="text-xs text-muted-foreground text-center">
              +{data.length - 6} more categories
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
