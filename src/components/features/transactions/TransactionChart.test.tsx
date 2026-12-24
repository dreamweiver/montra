import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Transaction } from "@/types";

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

import TransactionChart from "./TransactionChart";
import { formatCurrency } from "@/lib/utils";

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

describe("TransactionChart", () => {
  it("shows an empty state when there are no transactions", () => {
    render(<TransactionChart transactions={[]} />);
    expect(screen.getByText("No data to display")).toBeInTheDocument();
  });

  it("renders the title and income/expense totals", () => {
    render(
      <TransactionChart
        transactions={[
          tx({ id: 1, type: "income", amount: "4000", transaction_date: "2026-04-01" }),
          tx({ id: 2, type: "expense", amount: "1500", transaction_date: "2026-04-02" }),
        ]}
      />
    );
    expect(screen.getByText("Income vs Expense")).toBeInTheDocument();
    expect(screen.getByText(formatCurrency(4000))).toBeInTheDocument();
    expect(screen.getByText(formatCurrency(1500))).toBeInTheDocument();
  });
});
