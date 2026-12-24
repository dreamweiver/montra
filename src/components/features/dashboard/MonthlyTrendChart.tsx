"use client";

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
import { formatCurrency } from "@/lib/utils";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useMounted } from "@/hooks/useMounted";

interface MonthlyTrend {
  month: string;
  income: number;
  expense: number;
}

interface MonthlyTrendChartProps {
  data: MonthlyTrend[];
  title?: string;
}

const AXIS_TICK = { fill: "var(--muted-foreground)", fontSize: 12 };

export default function MonthlyTrendChart({
  data,
  title = "Monthly Trend",
}: MonthlyTrendChartProps) {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const mounted = useMounted();

  if (data.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        <div className="flex items-center justify-center h-48 md:h-64 text-muted-foreground">
          No transaction data available
        </div>
      </Card>
    );
  }

  const chartData = data.map((item) => ({
    month: item.month,
    Income: item.income,
    Expense: item.expense,
  }));

  const totalIncome = data.reduce((sum, item) => sum + item.income, 0);
  const totalExpense = data.reduce((sum, item) => sum + item.expense, 0);

  return (
    <Card className="p-6">
      <div className="flex flex-col gap-2 mb-4 md:flex-row md:items-center md:justify-between md:mb-6">
        <h3 className="text-lg font-semibold">{title}</h3>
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
            <BarChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                tick={AXIS_TICK}
                tickLine={false}
                axisLine={{ stroke: "var(--border)" }}
              />
              <YAxis
                tickFormatter={(v) => formatCurrency(v)}
                width={isDesktop ? 80 : 50}
                tick={AXIS_TICK}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ fill: "var(--muted-foreground)", opacity: 0.1 }}
              />
              <Bar dataKey="Income" fill="#16a34a" radius={[4, 4, 0, 0]} maxBarSize={48} />
              <Bar dataKey="Expense" fill="#dc2626" radius={[4, 4, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
