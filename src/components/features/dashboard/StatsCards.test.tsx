import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/lib/utils", () => ({
  formatCurrency: (amount: number) => `₹${amount}`,
  cn: (...args: string[]) => args.join(" "),
}));

import StatsCards from "./StatsCards";

describe("StatsCards", () => {
  const baseProps = {
    totalIncome: 5000,
    totalExpense: 2000,
    balance: 3000,
    transactionCount: 12,
  };

  it("renders all four stat titles", () => {
    render(<StatsCards {...baseProps} />);
    expect(screen.getByText("Total Income")).toBeInTheDocument();
    expect(screen.getByText("Total Expense")).toBeInTheDocument();
    expect(screen.getByText("Balance")).toBeInTheDocument();
    expect(screen.getByText("Transactions")).toBeInTheDocument();
  });

  it("formats monetary values and shows raw transaction count", () => {
    render(<StatsCards {...baseProps} />);
    expect(screen.getByText("₹5000")).toBeInTheDocument();
    expect(screen.getByText("₹2000")).toBeInTheDocument();
    expect(screen.getByText("₹3000")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
  });

  it("uses blue for a non-negative balance", () => {
    render(<StatsCards {...baseProps} balance={3000} />);
    expect(screen.getByText("₹3000").className).toContain("text-blue-600");
  });

  it("uses red for a negative balance", () => {
    render(<StatsCards {...baseProps} balance={-500} />);
    expect(screen.getByText("₹-500").className).toContain("text-red-600");
  });

  it("treats a zero balance as non-negative (blue)", () => {
    render(<StatsCards {...baseProps} balance={0} />);
    expect(screen.getByText("₹0").className).toContain("text-blue-600");
  });
});
