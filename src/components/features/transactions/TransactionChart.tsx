"use client";

// =============================================================================
// TransactionChart Component
// =============================================================================
// Displays transactions over time as a bar chart with clear income/expense.
// =============================================================================

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Card } from "@/components/ui/card";
import { ChartTooltip } from "@/components/shared/ChartTooltip";
import { format, eachDayOfInterval, startOfDay, subDays } from "date-fns";
import { formatCurrency } from "@/lib/utils";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useMounted } from "@/hooks/useMounted";
import type { Transaction } from "@/types";

// =============================================================================
// Types
// =============================================================================
interface TransactionChartProps {
  transactions: Transaction[];
  title?: string;
}

const AXIS_TICK = { fill: "var(--muted-foreground)", fontSize: 12 };

// =============================================================================
// Helper: Format Currency for Chart (compact - K, L, Cr)
// =============================================================================
function formatChartValue(amount: number): string {
  if (amount === 0) return "₹0";
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount}`;
}

// =============================================================================
// Helper: Parse Date (handles both string and Date)
// =============================================================================
function parseDate(date: string | Date): Date {
  if (date instanceof Date) return date;
  return new Date(date);
}

// =============================================================================
// Main Component
// =============================================================================
export default function TransactionChart({
  transactions,
  title = "Income vs Expense",
}: TransactionChartProps) {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const mounted = useMounted();

  if (transactions.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        <div className="flex items-center justify-center h-48 text-muted-foreground">
          No data to display
        </div>
      </Card>
    );
  }

  // Get date range - use last 14 days for cleaner display
  const dates = transactions.map((tx) => startOfDay(parseDate(tx.transaction_date)));
  const maxDate = new Date(Math.max(...dates.map((d) => d.getTime())));
  const minDate = new Date(Math.min(...dates.map((d) => d.getTime())));
  
  // Limit range to avoid too many bars
  const daysDiff = Math.ceil((maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24));
  const effectiveMinDate = daysDiff > 14 ? subDays(maxDate, 13) : minDate;

  // Generate all days in range
  const allDays = eachDayOfInterval({ start: effectiveMinDate, end: maxDate });

  // Aggregate by day
  const dailyData = allDays.map((day) => {
    const dayStr = format(day, "yyyy-MM-dd");
    const dayTransactions = transactions.filter(
      (tx) => format(parseDate(tx.transaction_date), "yyyy-MM-dd") === dayStr
    );

    const income = dayTransactions
      .filter((tx) => tx.type === "income")
      .reduce((sum, tx) => sum + parseFloat(tx.amount), 0);

    const expense = dayTransactions
      .filter((tx) => tx.type === "expense")
      .reduce((sum, tx) => sum + parseFloat(tx.amount), 0);

    return {
      date: format(day, "dd MMM"),
      Income: income,
      Expense: expense,
    };
  });

  // Calculate totals for summary
  const totalIncome = transactions
    .filter((tx) => tx.type === "income")
    .reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
  const totalExpense = transactions
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + parseFloat(tx.amount), 0);

  return (
    <Card className="p-6">
      <div className="flex flex-col gap-2 mb-4 md:flex-row md:items-center md:justify-between md:mb-6">
        <h3 className="text-lg font-semibold">{title}</h3>

        {/* Custom Legend */}
        <div className="flex flex-col gap-1 md:flex-row md:items-center md:gap-6">
          <div className="flex items-center gap-2">
            <span className="h-2 w-4 rounded-full bg-green-500" />
            <span className="text-sm font-medium">Income</span>
            <span className="text-sm font-bold tabular-nums text-green-600 dark:text-green-400">
              {formatCurrency(totalIncome)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-4 rounded-full bg-red-500" />
            <span className="text-sm font-medium">Expense</span>
            <span className="text-sm font-bold tabular-nums text-red-600 dark:text-red-400">
              {formatCurrency(totalExpense)}
            </span>
          </div>
        </div>
      </div>

      <div className="h-48 md:h-64 lg:h-72">
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailyData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tick={AXIS_TICK}
                tickLine={false}
                axisLine={{ stroke: "var(--border)" }}
              />
              <YAxis
                tickFormatter={formatChartValue}
                width={isDesktop ? 65 : 45}
                tick={AXIS_TICK}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ fill: "var(--muted-foreground)", opacity: 0.1 }}
              />
              <Bar dataKey="Income" fill="#16a34a" radius={[4, 4, 0, 0]} maxBarSize={40} />
              <Bar dataKey="Expense" fill="#dc2626" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
