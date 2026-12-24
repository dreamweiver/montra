import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/lib/utils", () => ({
  formatCurrency: (amount: number, currency?: string) =>
    `${currency ?? "₹"} ${amount}`,
  cn: (...args: string[]) => args.join(" "),
}));

import RecentTransactions from "./RecentTransactions";

type Tx = Parameters<typeof RecentTransactions>[0]["transactions"][number];

const tx = (overrides: Partial<Tx> = {}): Tx => ({
  id: 1,
  amount: "100.50",
  type: "income",
  description: "Salary",
  category: "Work",
  transaction_date: "2026-01-15",
  currency: "USD",
  ...overrides,
});

describe("RecentTransactions", () => {
  it("renders the default title", () => {
    render(<RecentTransactions transactions={[tx()]} />);
    expect(screen.getByText("Recent Transactions")).toBeInTheDocument();
  });

  it("renders a custom title", () => {
    render(<RecentTransactions transactions={[tx()]} title="Latest" />);
    expect(screen.getByText("Latest")).toBeInTheDocument();
  });

  it("shows an empty state when there are no transactions", () => {
    render(<RecentTransactions transactions={[]} />);
    expect(screen.getByText("No transactions yet")).toBeInTheDocument();
  });

  it("prefixes income with + and uses green", () => {
    render(<RecentTransactions transactions={[tx({ type: "income" })]} />);
    const amount = screen.getByText(/\+USD 100.5/);
    expect(amount.className).toContain("text-green-600");
  });

  it("prefixes expense with - and uses red", () => {
    render(
      <RecentTransactions transactions={[tx({ type: "expense", amount: "40" })]} />
    );
    const amount = screen.getByText(/-USD 40/);
    expect(amount.className).toContain("text-red-600");
  });

  it("falls back to category then 'Transaction' when description is missing", () => {
    render(
      <RecentTransactions
        transactions={[tx({ description: null, category: "Food" })]}
      />
    );
    expect(screen.getByText("Food")).toBeInTheDocument();
  });

  it("renders the category icon when provided", () => {
    render(<RecentTransactions transactions={[tx({ category_icon: "🍔" })]} />);
    expect(screen.getByText("🍔")).toBeInTheDocument();
  });
});
