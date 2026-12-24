"use client";

// =============================================================================
// TransactionPieChart Component
// =============================================================================
// Displays transaction breakdown by category as a donut chart.
// =============================================================================

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Card } from "@/components/ui/card";
import { ChartTooltip } from "@/components/shared/ChartTooltip";
import { formatCurrency } from "@/lib/utils";
import { useMounted } from "@/hooks/useMounted";
import type { Transaction } from "@/types";

// =============================================================================
// Types
// =============================================================================
interface TransactionPieChartProps {
  transactions: Transaction[];
  title?: string;
}

// =============================================================================
// Category color palette (hex) — used for both the donut and the legend.
// =============================================================================
const CHART_COLORS = [
  "#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16",
  "#22c55e", "#10b981", "#14b8a6", "#06b6d4", "#0ea5e9",
  "#3b82f6", "#6366f1", "#8b5cf6", "#a855f7", "#d946ef",
  "#ec4899", "#f43f5e", "#64748b", "#6b7280", "#71717a",
];

// =============================================================================
// Main Component
// =============================================================================
export default function TransactionPieChart({
  transactions,
  title = "Spending by Category",
}: TransactionPieChartProps) {
  const mounted = useMounted();

  // Filter only expenses for pie chart
  const expenses = transactions.filter((tx) => tx.type === "expense");

  if (expenses.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        <div className="flex items-center justify-center h-48 text-muted-foreground">
          No expense data
        </div>
      </Card>
    );
  }

  // Aggregate by category
  const categoryMap = new Map<string, number>();
  expenses.forEach((tx) => {
    const cat = tx.category || "Uncategorized";
    categoryMap.set(cat, (categoryMap.get(cat) || 0) + parseFloat(tx.amount));
  });

  // Convert to array and sort by amount
  const categoryData = Array.from(categoryMap.entries())
    .map(([name, value]) => ({
      name,
      value,
    }))
    .sort((a, b) => b.value - a.value);

  const totalExpense = categoryData.reduce((sum, c) => sum + c.value, 0);

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>

      <div className="flex flex-col lg:flex-row items-center gap-6">
        {/* Donut Chart */}
        <div className="h-40 w-40 md:h-52 md:w-52">
          {mounted && (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="60%"
                  outerRadius="90%"
                  paddingAngle={2}
                  stroke="var(--card)"
                  strokeWidth={2}
                >
                  {categoryData.map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip useItemName />} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Legend with values */}
        <div className="w-full lg:w-1/2 space-y-2 max-h-40 md:max-h-52 overflow-y-auto">
          {categoryData.map((item, idx) => {
            const percentage = ((item.value / totalExpense) * 100).toFixed(1);
            return (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                  />
                  <span className="truncate max-w-[150px] md:max-w-[120px]">{item.name}</span>
                </div>
                <div className="flex items-center gap-2 text-right">
                  <span className="font-medium tabular-nums">{formatCurrency(item.value)}</span>
                  <span className="text-muted-foreground text-xs w-12 tabular-nums">
                    ({percentage}%)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Total */}
      <div className="mt-4 pt-4 border-t flex justify-between items-center">
        <span className="font-medium">Total Expenses</span>
        <span className="text-lg font-bold tabular-nums text-red-600 dark:text-red-400">
          {formatCurrency(totalExpense)}
        </span>
      </div>
    </Card>
  );
}
