import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";

vi.mock("@/lib/utils", () => ({
  formatCurrency: (amount: number) => `₹${amount}`,
  cn: (...args: string[]) => args.join(" "),
}));

import TransactionStats from "./TransactionStats";
import type { Transaction } from "@/types";

const tx = (over: Partial<Transaction> = {}): Transaction => ({
  id: 1,
  user_id: "u1",
  amount: "100",
  type: "income",
  description: null,
  category: null,
  currency: "INR",
  transaction_date: "2026-01-01",
  created_at: "2026-01-01",
  ...over,
});

// The label, value and count <p> tags share a parent <div> inside each Card.
const block = (label: string) => screen.getByText(label).parentElement as HTMLElement;

describe("TransactionStats", () => {
  it("renders the three stat labels", () => {
    render(<TransactionStats transactions={[tx()]} />);
    expect(screen.getByText("Income")).toBeInTheDocument();
    expect(screen.getByText("Expense")).toBeInTheDocument();
    expect(screen.getByText("Net")).toBeInTheDocument();
  });

  it("sums income and expense separately", () => {
    render(
      <TransactionStats
        transactions={[
          tx({ id: 1, type: "income", amount: "300" }),
          tx({ id: 2, type: "income", amount: "200" }),
          tx({ id: 3, type: "expense", amount: "150" }),
        ]}
      />
    );
    expect(within(block("Income")).getByText("₹500")).toBeInTheDocument();
    expect(within(block("Expense")).getByText("₹150")).toBeInTheDocument();
    expect(within(block("Net")).getByText("₹350")).toBeInTheDocument();
  });

  it("uses blue for a non-negative net balance", () => {
    render(<TransactionStats transactions={[tx({ type: "income", amount: "100" })]} />);
    expect(within(block("Net")).getByText("₹100").className).toContain("text-blue-600");
  });

  it("uses red for a negative net balance", () => {
    render(
      <TransactionStats transactions={[tx({ type: "expense", amount: "100" })]} />
    );
    expect(within(block("Net")).getByText("₹-100").className).toContain("text-red-600");
  });

  it("uses the singular form for a single transaction", () => {
    render(<TransactionStats transactions={[tx({ type: "income" })]} />);
    expect(
      within(block("Net")).getByText(
        (_, el) => el?.textContent === "1 transaction"
      )
    ).toBeInTheDocument();
  });

  it("uses the plural form for multiple transactions", () => {
    render(
      <TransactionStats
        transactions={[
          tx({ id: 1, type: "income" }),
          tx({ id: 2, type: "income" }),
        ]}
      />
    );
    expect(
      within(block("Net")).getByText(
        (_, el) => el?.textContent === "2 transactions"
      )
    ).toBeInTheDocument();
  });
});
