import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PieChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Pie: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Cell: () => null,
  Tooltip: () => null,
}));

import SpendingChart from "./SpendingChart";

describe("SpendingChart", () => {
  it("shows an empty state when there is no data", () => {
    render(<SpendingChart data={[]} />);
    expect(screen.getByText("No expense data available")).toBeInTheDocument();
  });

  it("renders the title and category legend", () => {
    render(
      <SpendingChart
        data={[
          { category: "Food", amount: 1500, percentage: 75, color: "#ef4444", icon: "🍕" },
          { category: "Transport", amount: 500, percentage: 25, color: "#f97316", icon: "🚗" },
        ]}
      />
    );
    expect(screen.getByText("Spending by Category")).toBeInTheDocument();
    expect(screen.getByText(/Food/)).toBeInTheDocument();
    expect(screen.getByText(/Transport/)).toBeInTheDocument();
    expect(screen.getByText("(75.0%)")).toBeInTheDocument();
  });

  it("summarizes extra categories beyond the first six", () => {
    const data = Array.from({ length: 8 }).map((_, i) => ({
      category: `Cat ${i}`,
      amount: 100,
      percentage: 12.5,
      color: "#6b7280",
      icon: "📦",
    }));
    render(<SpendingChart data={data} />);
    expect(screen.getByText("+2 more categories")).toBeInTheDocument();
  });
});
