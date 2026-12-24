import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Transaction } from "@/types";

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PieChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Pie: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Cell: () => null,
  Tooltip: () => null,
}));

import TransactionPieChart from "./TransactionPieChart";

const tx = (over: Partial<Transaction>): Transaction => ({
  id: 1,
  user_id: "u1",
  amount: "100",
  type: "expense",
  description: null,
  category: "Food",
  currency: "INR",
  transaction_date: "2026-04-01",
  created_at: "2026-04-01",
  ...over,
});

describe("TransactionPieChart", () => {
  it("shows an empty state when there are no expenses", () => {
    render(<TransactionPieChart transactions={[tx({ type: "income", amount: "500" })]} />);
    expect(screen.getByText("No expense data")).toBeInTheDocument();
  });

  it("aggregates expenses by category and shows the total", () => {
    render(
      <TransactionPieChart
        transactions={[
          tx({ id: 1, category: "Food", amount: "300" }),
          tx({ id: 2, category: "Food", amount: "200" }),
          tx({ id: 3, category: "Travel", amount: "500" }),
        ]}
      />
    );
    expect(screen.getByText("Spending by Category")).toBeInTheDocument();
    expect(screen.getByText("Total Expenses")).toBeInTheDocument();
    expect(screen.getByText("Food")).toBeInTheDocument();
    expect(screen.getByText("Travel")).toBeInTheDocument();
  });
});
