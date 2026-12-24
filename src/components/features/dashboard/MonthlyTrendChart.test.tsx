import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

// Stub Recharts so jsdom needn't provide ResizeObserver / SVG layout.
vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  BarChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Bar: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
}));
vi.mock("@/hooks/useMediaQuery", () => ({ useMediaQuery: () => true }));

import MonthlyTrendChart from "./MonthlyTrendChart";
import { formatCurrency } from "@/lib/utils";

describe("MonthlyTrendChart", () => {
  it("shows an empty state when there is no data", () => {
    render(<MonthlyTrendChart data={[]} />);
    expect(screen.getByText("No transaction data available")).toBeInTheDocument();
  });

  it("renders the title, legend, and computed totals", () => {
    render(
      <MonthlyTrendChart
        data={[
          { month: "Mar 2026", income: 2000, expense: 1000 },
          { month: "Apr 2026", income: 3000, expense: 2000 },
        ]}
      />
    );
    expect(screen.getByText("Monthly Trend")).toBeInTheDocument();
    expect(screen.getByText("Income")).toBeInTheDocument();
    expect(screen.getByText("Expense")).toBeInTheDocument();
    expect(screen.getByText(formatCurrency(5000))).toBeInTheDocument(); // total income
    expect(screen.getByText(formatCurrency(3000))).toBeInTheDocument(); // total expense
  });

  it("honors a custom title", () => {
    render(<MonthlyTrendChart data={[{ month: "Apr 2026", income: 1, expense: 0 }]} title="Trend X" />);
    expect(screen.getByText("Trend X")).toBeInTheDocument();
  });
});
